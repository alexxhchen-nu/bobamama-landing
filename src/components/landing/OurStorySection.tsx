import { ResponsivePicture } from '@/components/ResponsivePicture';

interface OurStorySectionProps {
  onOpenApp: () => void;
}

const POSTCARDS = [
  {
    assetId: 'bobamama-characters',
    alt: "First-person sunlit view across Grandma Bobamama's pearl milk tea counter in Taipei",
    caption: "Grandma's counter · Morning shift",
    tilt: 'md:-rotate-[1.8deg] md:translate-y-1',
  },
  {
    assetId: 'ch2-snack-lane',
    alt: "Auntie Lin's steaming douhua stall down the sunlit Taipei snack lane",
    caption: "Auntie Lin's stall · Snack lane",
    tilt: 'md:rotate-0',
  },
  {
    assetId: 'ch3-scooter-run',
    alt: "Uncle Chen's scooter delivery run through a quiet morning Taipei alley",
    caption: "Uncle Chen's run · Back alley",
    tilt: 'md:rotate-[1.6deg] md:translate-y-1',
  },
] as const;

export function OurStorySection({ onOpenApp }: OurStorySectionProps) {
  return (
    <section
      id="heritage"
      aria-labelledby="our-story-heading"
      className="relative overflow-x-clip border-t border-[#5D3D21]/14 bg-[#FCF9F2] py-20 sm:py-28 px-5 sm:px-6"
    >
      {/* Opening letter column */}
      <div className="mx-auto max-w-[540px] flex flex-col gap-6 font-serif text-[1.0625rem] sm:text-[1.125rem] leading-[1.8] text-[#35261B]">
        <h2
          id="our-story-heading"
          className="font-serif text-3xl sm:text-[2.125rem] font-medium tracking-tight text-[#241912] mb-1"
        >
          Our Story
        </h2>

        <p>
          Let us tell you how we got here.
          <br />
          Not the textbook version. The real one.
        </p>

        <p>
          Most of us grew up hearing Taiwanese across the kitchen table, from a
          grandma rinsing tapioca pearls or calling out from the stove. Our ears
          knew every warm phrase by heart. The moment we tried to answer back,
          our voice froze.
        </p>
      </div>

      {/* Wide horizontal illustrated postcard strip */}
      <div className="mx-auto max-w-5xl my-14 sm:my-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 items-center">
          {POSTCARDS.map((card) => (
            <figure
              key={card.assetId}
              className={`group transition-transform duration-300 ease-out hover:rotate-0 hover:-translate-y-1 ${card.tilt}`}
            >
              <div className="paper-frame p-1.5">
                <div className="aspect-[16/10] overflow-hidden bg-[#FBF2E3]">
                  <ResponsivePicture
                    assetId={card.assetId}
                    alt={card.alt}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
              <figcaption className="mt-2.5 text-center font-mono text-[11px] tracking-wide text-[#6E5643]">
                {card.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Closing letter column + handwritten signature */}
      <div className="mx-auto max-w-[540px] flex flex-col gap-6 font-serif text-[1.0625rem] sm:text-[1.125rem] leading-[1.8] text-[#35261B]">
        <p>
          And here is what we saw. Language apps got flashier. Streaks got
          louder. Yet none of them started from what a heritage ear already
          knows, or sat down to explain why tones shift when you actually speak
          a sentence aloud.
        </p>

        <p>
          That is when it clicked. You do not need another sterile deck of
          isolated words. You need a familiar counter, a patient grandma who
          hears what you meant, and neighbors down the alley who give you a
          reason to answer back.
        </p>

        <p>
          That is how we got to Bobamama. One cup, one tone, one chapter at a
          time, built for the moment you finally reply without freezing.
        </p>

        {/* Signature block (zhongguose 鹿皮褐 #D99156 ink) */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 180 42"
              className="w-36 h-9 text-[#D99156]"
              fill="none"
            >
              <path
                d="M8 31 C16 14, 24 9, 28 24 C31 32, 37 16, 44 19 C49 21, 47 30, 54 27 C61 24, 66 13, 72 22 C76 28, 82 17, 89 22 C94 26, 98 18, 105 22 C111 25, 118 14, 125 22 C131 28, 141 21, 152 22 C159 22, 166 20, 171 19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 23 C22 22, 29 21, 35 20"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
            <p className="font-sans text-xs text-[#6E5643] leading-snug">
              From the counter,
              <br />
              <span className="font-semibold text-[#241912]">Bobamama</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenApp}
            className="btn-stamp self-start sm:self-end inline-flex items-center justify-center rounded-full px-5 py-2 font-sans text-sm font-medium cursor-pointer"
          >
            Pull up a stool
          </button>
        </div>
      </div>
    </section>
  );
}
