import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
  onNavigate: (path: string) => void;
}

export function LegalPage({ kind, onNavigate }: LegalPageProps) {
  const isPrivacy = kind === 'privacy';
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl flex flex-col gap-6">
        <Button variant="ghost" size="sm" className="w-fit rounded-full" onClick={() => onNavigate('/')}>
          <ArrowLeft data-icon="inline-start" />
          Back to Bobamama
        </Button>

        <Card className="shadow-sm">
          <CardHeader className="gap-2">
            <Badge variant="secondary" className="w-fit">
              Prototype Policy
            </Badge>
            <CardTitle className="text-3xl">{isPrivacy ? 'Privacy Policy' : 'Terms of Use'}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {isPrivacy ? (
              <>
                <p>
                  When you join the Bobamama early-access waitlist, we store only your normalized email address and submission timestamp in Cloudflare Workers KV so we can notify you when the full app opens.
                </p>
                <p>
                  Your interactive learning progress (pearls, chapter completion, tone mastery, and daily review queue) is stored solely in your own browser&apos;s localStorage under key bobamama_mvp_state_v1 and is never uploaded to any server.
                </p>
                <p>We use zero third-party ad trackers, zero analytics cookies, and never sell or share your email address.</p>
              </>
            ) : (
              <>
                <p>
                  Bobamama is currently an early-access design and learning prototype for Taiwanese Hokkien (Tâi-gí). All interactive drills and chapters are provided free to explore.
                </p>
                <p>
                  Taiwanese Hokkien romanization (Tâi-lô) and tone sandhi examples are continuously refined with native speakers before final production audio release.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
