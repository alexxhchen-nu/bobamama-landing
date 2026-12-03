import { useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { LandingPage } from '@/pages/LandingPage';
import { AppShell } from '@/pages/AppShell';
import { LegalPage } from '@/pages/LegalPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function normalizePath(pathname: string) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean;
}

export function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPop = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  function navigate(nextPath: string) {
    const clean = normalizePath(nextPath);
    if (clean === path) return;
    const commit = () => {
      window.history.pushState(null, '', clean);
      setPath(clean);
      window.scrollTo({ top: 0 });
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(commit);
    } else {
      commit();
    }
  }

  let page;
  if (path === '/' || path === '/index.html') {
    page = <LandingPage onNavigate={navigate} />;
  } else if (path === '/app' || path.startsWith('/app/')) {
    page = <AppShell onNavigate={navigate} />;
  } else if (path === '/privacy' || path === '/privacy.html') {
    page = <LegalPage kind="privacy" onNavigate={navigate} />;
  } else if (path === '/terms' || path === '/terms.html') {
    page = <LegalPage kind="terms" onNavigate={navigate} />;
  } else {
    page = <NotFoundPage onNavigate={navigate} />;
  }

  return (
    <>
      {page}
      <Toaster
        position="top-center"
        offset={72}
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#182D24',
            border: '1.5px solid #182D24',
            boxShadow: '0 3px 0 #2D7352',
            borderRadius: '999px',
            padding: '10px 18px',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 500,
          },
        }}
      />
    </>
  );
}

export default App;
