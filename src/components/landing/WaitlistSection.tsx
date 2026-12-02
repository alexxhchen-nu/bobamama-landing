import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type WaitlistStatus = 'idle' | 'submitting' | 'joined' | 'exists' | 'invalid' | 'rate_limited' | 'error';

const STATUS_COPY: Record<Exclude<WaitlistStatus, 'idle' | 'submitting'>, { title: string; body: string; ok: boolean }> = {
  joined: {
    title: "You're on the counter list!",
    body: "We'll send one note when the full shop opens — zero spam, zero noise.",
    ok: true,
  },
  exists: {
    title: "You're already saved!",
    body: 'That email is already on our early-access list. Grandma kept your seat warm.',
    ok: true,
  },
  invalid: {
    title: 'Check that email address',
    body: 'Please enter a valid email address so we can reach you when doors open.',
    ok: false,
  },
  rate_limited: {
    title: 'Easy there — too many tries',
    body: 'Wait a minute and try again, or jump straight into the interactive prototype app.',
    ok: false,
  },
  error: {
    title: 'Waitlist is taking a breather',
    body: 'Could not reach /api/waitlist right now (local static previews do not run Cloudflare Functions).',
    ok: false,
  },
};

export function WaitlistSection({ onJoined }: { onJoined: () => void }) {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<WaitlistStatus>('idle');
  const [awarded, setAwarded] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('waitlist');
    if (q && q in STATUS_COPY) {
      setStatus(q as WaitlistStatus);
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('invalid');
      return;
    }

    setStatus('submitting');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: trimmed, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201 || data.status === 'joined') {
        setStatus('joined');
        setEmail('');
        if (!awarded) {
          setAwarded(true);
          onJoined();
        }
      } else if (data.status === 'exists') {
        setStatus('exists');
      } else if (res.status === 429) {
        setStatus('rate_limited');
      } else if (res.status === 400) {
        setStatus('invalid');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  const feedback = status !== 'idle' && status !== 'submitting' ? STATUS_COPY[status] : null;

  return (
    <section id="waitlist" className="py-16 md:py-20 px-4 sm:px-6 border-t">
      <div className="mx-auto max-w-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl sm:text-4xl">Save a seat at the counter</h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Free to join. One email when Bobamama opens full speaking chapters with native Taiwanese audio.
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="font-sans text-base font-semibold">Early-access waitlist</CardTitle>
            <CardDescription>Stored securely in Cloudflare KV. Unsubscribe anytime.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <form onSubmit={handleSubmit} action="/api/waitlist" method="POST" noValidate className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="waitlist-email" className="sr-only">
                Email address
              </label>
              <Input
                id="waitlist-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={status === 'invalid'}
                className="rounded-full h-11 px-4 flex-1 min-w-0"
              />
              {/* Honeypot field matching functions/api/waitlist.js */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="sr-only"
                aria-hidden="true"
              />
              <Button type="submit" disabled={status === 'submitting'} className="rounded-full h-11 px-6 shrink-0">
                {status === 'submitting' ? 'Saving...' : 'Get early access'}
              </Button>
            </form>

            {feedback && (
              <Alert
                role="status"
                aria-live="polite"
                className={
                  feedback.ok
                    ? 'bg-secondary border-primary text-secondary-foreground'
                    : 'bg-[#FBEAEA] border-[#B3392F] text-[#7A1F18]'
                }
              >
                {feedback.ok ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
                <AlertTitle>{feedback.title}</AlertTitle>
                <AlertDescription>{feedback.body}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
