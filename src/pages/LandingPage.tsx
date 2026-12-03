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
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-[#182D24]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-[#182D24] text-[#F6F8F7] px-4 py-2 rounded-full font-sans text-sm"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 bg-[#F6F8F7]/92 backdrop-blur-md border-b border-[#182D24]/10">
        <div className="mx-auto max-w-6xl h-16 px-5 sm:px-6 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 text-2xl tracking-tight text-[#182D24] shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="inline-flex items-center justify-center size-8 rounded-full border border-[#182D24] bg-[#EAF2EE] shadow-[0_1.5px_0_#182D24] transition-transform duration-200 hover:-rotate-6">
              <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5 shrink-0" />
            </span>
            <span>Bobamama</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1.5 font-sans">
            <a href="#shop" className="nav-pill-3d px-3.5 py-1.5 rounded-full text-sm font-medium">
              The shop
            </a>
            <a href="#tones" className="nav-pill-3d px-3.5 py-1.5 rounded-full text-sm font-medium">
              Tone stall
            </a>
            <a href="#heritage" className="nav-pill-3d px-3.5 py-1.5 rounded-full text-sm font-medium">
              Our story
            </a>
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="nav-pill-3d px-3.5 py-1.5 rounded-full text-sm font-medium"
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
        {/* Taipei Morning Porcelain Hero: asymmetric split on desktop, illustration forward */}
        <section className="px-5 sm:px-6 pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-10 lg:gap-12 items-center">
            <div className="flex flex-col items-start gap-5">
              <h1 className="text-5xl sm:text-6xl leading-[1.03] tracking-tight text-[#182D24]">
                Learn Taiwanese in grandma&apos;s boba shop
              </h1>
              <p className="font-serif text-lg sm:text-[1.2rem] leading-[1.7] text-[#4E665B] max-w-[38ch]">
                You grew up hearing Taiwanese at home. Practice speaking it back with clear tones, one counter conversation at a time.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 font-sans">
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
              <p className="font-sans text-xs text-[#4E665B]">
                Free to join. Chapters 1 to 3 are open in the prototype now.
              </p>
            </div>

            <figure className="w-full">
              <div className="paper-frame p-2 sm:p-2.5 rounded-xl">
                <div className="aspect-[16/9] overflow-hidden rounded-lg bg-[#EAF2EE]">
                  <ResponsivePicture
                    assetId="bobamama-shop-hero"
                    alt="First-person Studio Ghibli morning view across Grandma Bobamama's Taipei pearl milk tea stall"
                    sizes="(max-width: 1024px) 100vw, 680px"
                    priority
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-3 text-left font-sans text-xs text-[#4E665B]">
                Morning shift at Ah-ma&apos;s counter. Pull up a stool and order in Taiwanese.
              </figcaption>
            </figure>
          </div>
        </section>

        <ShopCastSection />

        <ToneStallSection onCorrect={() => {}} />

        <OurStorySection onOpenApp={() => onNavigate('/app')} />

        <WaitlistSection onJoined={() => notifyPearl('Seat saved on the waitlist.')} />
      </main>

      <footer className="border-t border-[#182D24]/12 bg-[#F6F8F7] text-[#182D24] py-14 px-5 sm:px-6">
        <div className="mx-auto max-w-[540px] flex flex-col gap-4">
          <div className="flex items-center gap-2 text-2xl text-[#182D24]" style={{ fontFamily: 'var(--font-display)' }}>
            <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5" />
            <span>Bobamama</span>
          </div>
          <p className="font-serif text-sm text-[#4E665B] leading-relaxed">
            Design prototype. Native Taiwanese audio recordings are in progress; all drills work 100% visually.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-1 font-sans text-sm text-[#2D7352]">
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="underline decoration-[#C87228] underline-offset-4 hover:text-[#182D24]"
            >
              Interactive App
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="underline decoration-[#C87228] underline-offset-4 hover:text-[#182D24]"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="underline decoration-[#C87228] underline-offset-4 hover:text-[#182D24]"
            >
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
