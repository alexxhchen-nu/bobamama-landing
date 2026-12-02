import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
    <section id="waitlist" className="py-20 sm:py-24 px-5 sm:px-6 border-t border-[#5D3D21]/14 bg-[#FCF9F2]">
      <div className="mx-auto max-w-[540px] flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#986524]">
            Early Access
          </p>
          <h2 className="text-3xl sm:text-4xl text-[#241912]">Save a seat at the counter</h2>
          <p className="font-serif text-base sm:text-lg text-[#6E5643] leading-relaxed">
            Free to join. One quiet note when Bobamama opens full speaking chapters with native Taiwanese audio.
          </p>
        </div>

        <div className="paper-sheet rounded-xl p-6 flex flex-col gap-4 bg-[#FFFFFF]">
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
              className="rounded-full h-11 px-4 flex-1 min-w-0 bg-[#FCF9F2] border-[#5D3D21]/30 focus-visible:border-[#241912]"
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
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-stamp-dark rounded-full h-11 px-6 text-sm font-medium shrink-0 cursor-pointer disabled:opacity-60"
            >
              {status === 'submitting' ? 'Saving...' : 'I call dibs!'}
            </button>
          </form>

          <p className="text-xs text-[#6E5643]">
            Stored securely in Cloudflare KV. Zero spam, unsubscribe anytime.
          </p>

          {feedback && (
            <Alert
              role="status"
              aria-live="polite"
              className={
                feedback.ok
                  ? 'bg-[#FBF2E3] border-[#986524] text-[#241912]'
                  : 'bg-[#FAF0EE] border-[#8E443D] text-[#5C231D]'
              }
            >
              {feedback.ok ? <CheckCircle2 className="size-4 text-[#986524]" /> : <AlertCircle className="size-4 text-[#8E443D]" />}
              <AlertTitle>{feedback.title}</AlertTitle>
              <AlertDescription>{feedback.body}</AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </section>
  );
}
