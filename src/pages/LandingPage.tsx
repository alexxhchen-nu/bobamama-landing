import { useState } from 'react';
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
  const [pearls, setPearls] = useState(0);

  function addPearl(msg?: string) {
    setPearls((p) => p + 1);
    if (msg) toast.success(msg);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F2] text-[#241912]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-[#241912] text-[#FCF9F2] px-4 py-2 rounded-full text-sm"
      >
        Skip to content
      </a>

      {/* Superr-inspired minimal warm-paper header */}
      <header className="sticky top-0 z-40 bg-[#FCF9F2]/92 backdrop-blur-md border-b border-[#5D3D21]/12">
        <div className="mx-auto max-w-5xl h-16 px-5 sm:px-6 flex items-center gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 font-serif text-xl font-medium tracking-tight text-[#241912] min-w-0 shrink-0"
          >
            <span className="inline-flex items-center justify-center size-8 rounded-full border border-[#241912]/80 bg-[#FBF2E3] shadow-[0_1.5px_0_#241912]">
              <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5 shrink-0" />
            </span>
            <span className="truncate">Bobamama</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 ml-3">
            <a href="#shop" className="px-3 py-1.5 rounded-full text-sm text-[#6E5643] hover:bg-[#FBF2E3] hover:text-[#241912] transition-colors">
              The shop
            </a>
            <a href="#tones" className="px-3 py-1.5 rounded-full text-sm text-[#6E5643] hover:bg-[#FBF2E3] hover:text-[#241912] transition-colors">
              Tone stall
            </a>
            <a href="#heritage" className="px-3 py-1.5 rounded-full text-sm text-[#6E5643] hover:bg-[#FBF2E3] hover:text-[#241912] transition-colors">
              Our story
            </a>
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="px-3 py-1.5 rounded-full text-sm text-[#6E5643] hover:bg-[#FBF2E3] hover:text-[#241912] transition-colors"
            >
              Try app
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#5D3D21]/25 bg-[#FBF2E3] px-3 py-1 font-mono text-xs text-[#241912]"
              title="Pearls earned"
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full inline-block"
                style={{ background: 'radial-gradient(circle at 32% 30%, #D99156 0 24%, #3B2616 32%)' }}
              />
              <span>{pearls}</span>
              <span className="hidden sm:inline font-sans text-[#6E5643]">pearls</span>
            </span>
            <a
              href="#waitlist"
              className="btn-stamp inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium"
            >
              I call dibs!
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Editorial Hero: generous warm-paper whitespace + framed Taipei morning scene */}
        <section className="px-5 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-5xl flex flex-col items-center gap-10 sm:gap-12">
            <div className="mx-auto max-w-[600px] text-center flex flex-col items-center gap-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#986524]">
                Taipei Morning · Taiwanese Hokkien
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-[3.5rem] leading-[1.1] tracking-tight text-[#241912]">
                Learn Taiwanese in grandma&apos;s boba shop
              </h1>
              <p className="font-serif text-lg sm:text-[1.2rem] leading-[1.7] text-[#6E5643] max-w-[44ch]">
                You already understand it at home. Now speak it back with tones people actually understand, one chat and one chapter at a time.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
              <p className="text-xs text-[#6E5643]">
                Free to join. Try Chapters 1–3 right now in the interactive prototype.
              </p>
            </div>

            <figure className="w-full max-w-4xl">
              <div className="paper-frame p-2 sm:p-2.5">
                <div className="aspect-[16/9] overflow-hidden bg-[#FBF2E3]">
                  <ResponsivePicture
                    assetId="bobamama-shop-hero"
                    alt="First-person Studio Ghibli morning view across Grandma Bobamama's Taipei pearl milk tea stall"
                    sizes="(max-width: 1024px) 100vw, 896px"
                    priority
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-[#6E5643]">
                Morning shift at Ah-ma&apos;s stall · Pull up a stool and order in Taiwanese
              </figcaption>
            </figure>
          </div>
        </section>

        <ShopCastSection onPearl={() => addPearl('+1 pearl from the counter!')} />

        <ToneStallSection onCorrect={() => addPearl('+1 pearl — clean Tone 2!')} />

        <OurStorySection onOpenApp={() => onNavigate('/app')} />

        <WaitlistSection onJoined={() => addPearl('+1 pearl — seat saved!')} />
      </main>

      <footer className="border-t border-[#5D3D21]/14 bg-[#FBF2E3]/65 text-[#241912] py-12 px-5 sm:px-6">
        <div className="mx-auto max-w-5xl flex flex-col gap-4">
          <div className="flex items-center gap-2.5 font-serif text-lg text-[#241912]">
            <img src="/favicon.svg" alt="" width={20} height={20} className="size-5" />
            <span>Bobamama</span>
          </div>
          <p className="text-sm text-[#6E5643] max-w-xl leading-relaxed">
            Design prototype. Native Taiwanese audio recordings are in progress; all drills work 100% visually.
          </p>
          <div className="h-px bg-[#5D3D21]/15 my-1" />
          <div className="flex flex-wrap items-center gap-5 text-sm text-[#5D3D21]">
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
