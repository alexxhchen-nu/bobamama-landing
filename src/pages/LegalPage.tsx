import { ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
  onNavigate: (path: string) => void;
}

export function LegalPage({ kind, onNavigate }: LegalPageProps) {
  const isPrivacy = kind === 'privacy';
  return (
    <div className="min-h-screen bg-[#FCF9F2] text-[#241912] py-14 px-5 sm:px-6">
      <div className="mx-auto max-w-[560px] flex flex-col gap-8">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="btn-stamp w-fit inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="size-4" />
          Back to Bobamama
        </button>

        <article className="flex flex-col gap-5 font-serif text-[1.0625rem] leading-[1.8] text-[#35261B]">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#986524]">
            Prototype Policy
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#241912]">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
          </h1>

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
        </article>
      </div>
    </div>
  );
}
