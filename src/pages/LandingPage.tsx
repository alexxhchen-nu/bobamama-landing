import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ResponsivePicture } from '@/components/ResponsivePicture';
import { ShopCastSection } from '@/components/landing/ShopCastSection';
import { ToneStallSection } from '@/components/landing/ToneStallSection';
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
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-primary text-primary-foreground px-4 py-2 rounded-lg"
      >
        Skip to content
      </a>

      {/* Deep Oolong Top Bar */}
      <header className="sticky top-0 z-40 bg-gradient-to-b from-oolong-light to-oolong text-white border-b border-white/10 shadow-md">
        <div className="mx-auto max-w-6xl h-16 px-4 sm:px-6 flex items-center gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2.5 font-serif text-xl font-medium tracking-tight text-white min-w-0 shrink-0"
          >
            <img src="/favicon.svg" alt="" width={26} height={26} className="size-6 shrink-0" />
            <span className="truncate">Bobamama</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 ml-2">
            <a href="#shop" className="px-3 py-1.5 rounded-full text-sm text-white/85 hover:bg-white/10 hover:text-white transition-colors">
              The shop
            </a>
            <a href="#tones" className="px-3 py-1.5 rounded-full text-sm text-white/85 hover:bg-white/10 hover:text-white transition-colors">
              Tone stall
            </a>
            <a href="#heritage" className="px-3 py-1.5 rounded-full text-sm text-white/85 hover:bg-white/10 hover:text-white transition-colors">
              Heritage
            </a>
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="px-3 py-1.5 rounded-full text-sm text-white/85 hover:bg-white/10 hover:text-white transition-colors"
            >
              Try app
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <Badge variant="secondary" className="rounded-full bg-white/95 text-oolong px-3 py-1.5 font-mono gap-1.5">
              <span
                aria-hidden="true"
                className="size-3 rounded-full inline-block"
                style={{ background: 'radial-gradient(circle at 32% 30%, #68A385 0 18%, #1E352B 22%)' }}
              />
              <span>{pearls}</span>
              <span className="hidden sm:inline font-sans text-xs text-muted-foreground font-medium">pearls</span>
            </Badge>
            <Button asChild size="sm" className="rounded-full">
              <a href="#waitlist">Join waitlist</a>
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Hero — First-person Ghibli Grandma + Porcelain Morning Mist (crisp HiDPI AVIF/WebP <picture>) */}
        <section className="relative min-h-[min(84vh,760px)] grid items-end md:items-center overflow-hidden border-b bg-[#EDF3F0]">
          <ResponsivePicture
            assetId="bobamama-shop-hero"
            alt="First-person Studio Ghibli morning view across Grandma Bobamama's Taipei pearl milk tea stall"
            sizes="100vw"
            priority
            pictureClassName="absolute inset-0 block w-full h-full pointer-events-none select-none"
            className="w-full h-full object-cover object-[74%_16%] md:object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 md:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(246,248,247,0) 0%, rgba(246,248,247,0.38) 28%, rgba(246,248,247,0.94) 56%, rgba(246,248,247,0.99) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden md:block"
            style={{
              background:
                'linear-gradient(90deg, rgba(246,248,247,0.95) 0%, rgba(246,248,247,0.88) 34%, rgba(246,248,247,0.24) 50%, rgba(246,248,247,0) 64%), linear-gradient(180deg, rgba(246,248,247,0.04) 0%, rgba(246,248,247,0) 78%, rgba(246,248,247,0.36) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-6 py-10 md:py-16">
            <div className="max-w-md flex flex-col gap-4">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-secondary-foreground">
                Bobamama
              </p>
              <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] leading-[1.12] max-w-[13ch]">
                Learn Taiwanese in grandma&apos;s boba shop
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-[36ch] leading-relaxed">
                You understand it at home. Now speak it, with tones people actually understand, one chat and one chapter at a time.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button asChild size="lg" className="rounded-full px-6">
                  <a href="#waitlist">Get early access</a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-6 bg-card/95"
                  onClick={() => onNavigate('/app')}
                >
                  Open interactive app
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Free to join. Try Chapters 1–3 right now in the interactive prototype.
              </p>
            </div>
          </div>
        </section>

        <ShopCastSection onPearl={() => addPearl('+1 pearl from the counter!')} />

        <ToneStallSection onCorrect={() => addPearl('+1 pearl — clean Tone 2!')} />

        {/* Heritage Section */}
        <section id="heritage" className="py-16 md:py-20 px-4 sm:px-6 border-t">
          <div className="mx-auto max-w-4xl flex flex-col gap-6">
            <h2 className="text-3xl sm:text-4xl max-w-xl">
              Built for people who already hear Taiwanese at home
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl leading-relaxed">
              Most language apps start from scratch with character flashcards or skip Taiwanese Hokkien altogether. Bobamama starts from what your ear already knows and bridges the gap to confident speaking.
            </p>
            <Card className="bg-secondary/60 border-primary/25 shadow-none">
              <CardContent className="pt-6">
                <blockquote className="font-serif text-xl sm:text-2xl text-foreground leading-snug">
                  “I understand almost everything my grandma says — I just freeze the second I try to answer back.”
                </blockquote>
                <p className="text-sm text-muted-foreground mt-3">
                  Every chapter is designed for that exact moment across the counter.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <WaitlistSection onJoined={() => addPearl('+1 pearl — seat saved!')} />
      </main>

      <footer className="bg-gradient-to-b from-oolong-light to-oolong text-[#EDF4F0] border-t border-white/10 py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl flex flex-col gap-3">
          <div className="flex items-center gap-2 font-serif text-lg text-white">
            <img src="/favicon.svg" alt="" width={22} height={22} className="size-5" />
            <span>Bobamama</span>
          </div>
          <p className="text-sm text-[#EDF4F0]/80">
            Design prototype. Native Taiwanese audio recordings are in progress; all drills work 100% visually.
          </p>
          <Separator className="bg-white/15 my-1" />
          <div className="flex flex-wrap gap-4 text-sm">
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/app');
              }}
              className="underline underline-offset-4 hover:text-[#86BFA3]"
            >
              Interactive App
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="underline underline-offset-4 hover:text-[#86BFA3]"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="underline underline-offset-4 hover:text-[#86BFA3]"
            >
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
