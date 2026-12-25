import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import IssueDetail from './pages/IssueDetail';

function NotFoundPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
      >
        Back to Dashboard
      </Link>
    </main>
  );
}

function AppShell() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });
  const [createModalSignal, setCreateModalSignal] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('devtrack-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [isDark]);

  const handleNewIssueClick = () => {
    if (location.pathname !== '/') {
      navigate('/');
    }
    setCreateModalSignal((count) => count + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNewIssue={handleNewIssueClick}
      />
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              createModalSignal={createModalSignal}
              onConsumeCreateSignal={() => setCreateModalSignal(0)}
            />
          }
        />
        <Route path="/issues/:id" element={<IssueDetail />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </BrowserRouter>
  );
}
