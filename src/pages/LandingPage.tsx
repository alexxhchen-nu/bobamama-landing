import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { ResponsivePicture } from '@/components/ResponsivePicture';
import { ShopCastSection } from '@/components/landing/ShopCastSection';
import { ToneStallSection } from '@/components/landing/ToneStallSection';
import { OurStorySection } from '@/components/landing/OurStorySection';
import { WaitlistSection } from '@/components/landing/WaitlistSection';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  function notifyPearl(msg: string) {
    toast.success(msg);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F2] text-[#241912]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-[#241912] text-[#FCF9F2] px-4 py-2 rounded-full font-sans text-sm"
      >
        Skip to content
      </a>

      {/* Superr-minimal floating warm-paper bar */}
      <header className="sticky top-0 z-40 bg-[#FCF9F2]/90 backdrop-blur-md">
        <div className="mx-auto max-w-5xl h-16 px-5 sm:px-6 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 text-2xl tracking-tight text-[#241912] shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="inline-flex items-center justify-center size-8 rounded-full border border-[#241912]/80 bg-[#FBF2E3] shadow-[0_1.5px_0_#241912] transition-transform duration-200 hover:-rotate-6">
              <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5 shrink-0" />
            </span>
            <span>Bobamama</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 font-sans">
            <a href="#shop" className="px-3.5 py-1.5 rounded-full text-sm text-[#6E5643] hover:text-[#241912] hover:bg-[#FBF2E3]/80 transition-colors">
              The shop
            </a>
            <a href="#tones" className="px-3.5 py-1.5 rounded-full text-sm text-[#6E5643] hover:text-[#241912] hover:bg-[#FBF2E3]/80 transition-colors">
              Tone stall
            </a>
            <a href="#heritage" className="px-3.5 py-1.5 rounded-full text-sm text-[#6E5643] hover:text-[#241912] hover:bg-[#FBF2E3]/80 transition-colors">
              Our story
            </a>
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="px-3.5 py-1.5 rounded-full text-sm text-[#6E5643] hover:text-[#241912] hover:bg-[#FBF2E3]/80 transition-colors"
            >
              Try app
            </a>
          </nav>

          <a
            href="#waitlist"
            className="btn-stamp inline-flex items-center justify-center rounded-full px-4 py-1.5 font-sans text-sm font-medium shrink-0"
          >
            I call dibs!
          </a>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Editorial Storybook Hero */}
        <section className="px-5 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="mx-auto max-w-5xl flex flex-col items-center gap-14 sm:gap-16">
            <div className="mx-auto max-w-[620px] text-center flex flex-col items-center gap-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#986524]">
                Taipei Morning · Taiwanese Hokkien
              </p>
              <h1 className="text-5xl sm:text-6xl md:text-[4.5rem] leading-[1.03] tracking-tight text-[#241912]">
                Learn Taiwanese in <em className="italic text-[#5D3D21]">grandma&apos;s</em> boba shop
              </h1>
              <p className="font-serif text-lg sm:text-[1.25rem] leading-[1.72] text-[#6E5643] max-w-[42ch]">
                You already understand it at home. Now speak it back with tones people actually understand, one chat and one chapter at a time.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 font-sans">
                <a
                  href="#waitlist"
                  className="btn-stamp-dark inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium"
                >
                  Get early access
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/app')}
                  className="btn-stamp inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer"
                >
                  <span>Open interactive app</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
              <p className="font-sans text-xs text-[#6E5643]">
                Free to join. Try Chapters 1–3 right now in the interactive prototype.
              </p>
            </div>

            <figure className="w-full max-w-4xl group">
              <div className="paper-frame p-2 sm:p-2.5 md:-rotate-[0.4deg] group-hover:rotate-0">
                <div className="aspect-[16/9] overflow-hidden bg-[#FBF2E3]">
                  <ResponsivePicture
                    assetId="bobamama-shop-hero"
                    alt="First-person Studio Ghibli morning view across Grandma Bobamama's Taipei pearl milk tea stall"
                    sizes="(max-width: 1024px) 100vw, 896px"
                    priority
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                </div>
              </div>
              <figcaption className="mt-3.5 text-center font-mono text-[11px] tracking-wide text-[#6E5643]">
                Morning shift at Ah-ma&apos;s stall · Pull up a stool and order in Taiwanese
              </figcaption>
            </figure>
          </div>
        </section>

        <ShopCastSection onPearl={() => notifyPearl('+1 pearl from the counter!')} />

        <ToneStallSection onCorrect={() => notifyPearl('+1 pearl — clean Tone 2!')} />

        <OurStorySection onOpenApp={() => onNavigate('/app')} />

        <WaitlistSection onJoined={() => notifyPearl('+1 pearl — seat saved!')} />
      </main>

      <footer className="border-t border-[#5D3D21]/12 bg-[#FCF9F2] text-[#241912] py-14 px-5 sm:px-6">
        <div className="mx-auto max-w-[540px] flex flex-col gap-4">
          <div className="flex items-center gap-2 text-2xl text-[#241912]" style={{ fontFamily: 'var(--font-display)' }}>
            <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5" />
            <span>Bobamama</span>
          </div>
          <p className="font-serif text-sm text-[#6E5643] leading-relaxed">
            Design prototype. Native Taiwanese audio recordings are in progress; all drills work 100% visually.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1 font-sans text-sm text-[#5D3D21]">
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="underline decoration-[#D99156] underline-offset-4 hover:text-[#241912]"
            >
              Interactive App
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="underline decoration-[#D99156] underline-offset-4 hover:text-[#241912]"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="underline decoration-[#D99156] underline-offset-4 hover:text-[#241912]"
            >
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
