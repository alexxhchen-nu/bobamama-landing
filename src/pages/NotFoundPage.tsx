import { ArrowLeft } from 'lucide-react';

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="min-h-screen bg-[#FCF9F2] text-[#241912] flex items-center justify-center px-5">
      <div className="max-w-md text-center flex flex-col items-center gap-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#986524]">404 · Wrong Alley</p>
        <h1 className="font-serif text-4xl text-[#241912]">Grandma&apos;s stall is one block back</h1>
        <p className="font-serif text-base text-[#6E5643] leading-relaxed">
          The page you asked for isn&apos;t on this street. Head back to the boba counter or jump into the learning app.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            className="btn-stamp-dark inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium cursor-pointer"
            onClick={() => onNavigate('/')}
          >
            <ArrowLeft className="size-4" />
            Back to landing
          </button>
          <button
            type="button"
            className="btn-stamp inline-flex items-center rounded-full px-5 py-2 text-sm font-medium cursor-pointer"
            onClick={() => onNavigate('/app')}
          >
            Open interactive app
          </button>
        </div>
      </div>
    </div>
  );
}
