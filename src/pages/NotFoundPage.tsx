import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md text-center flex flex-col items-center gap-4">
        <p className="font-mono text-sm uppercase tracking-widest text-primary">404 · Wrong Alley</p>
        <h1 className="text-4xl">Grandma&apos;s stall is one block back</h1>
        <p className="text-muted-foreground">
          The page you asked for isn&apos;t on this street. Head back to the boba counter or jump into the learning app.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button className="rounded-full" onClick={() => onNavigate('/')}>
            <ArrowLeft data-icon="inline-start" />
            Back to landing
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => onNavigate('/app')}>
            Open interactive app
          </Button>
        </div>
      </div>
    </div>
  );
}
