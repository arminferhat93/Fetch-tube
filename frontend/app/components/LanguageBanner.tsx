import { useState, useEffect } from "react";
import { useLocation } from "react-router";

export function LanguageBanner() {
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith("/bs")) return;
    try {
      if (localStorage.getItem("fetchtube-lang-dismissed")) return;
    } catch {
      return;
    }
    const langs = Array.from(navigator.languages?.length ? navigator.languages : [navigator.language ?? "en"]);
    if (langs.some((l) => /^(bs|hr|sr)/i.test(l))) setShow(true);
  }, [pathname]);

  if (!show) return null;

  const dismiss = () => {
    setShow(false);
    try { localStorage.setItem("fetchtube-lang-dismissed", "1"); } catch { /* ignore */ }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-40 bg-zinc-900 border border-zinc-700/80 rounded-2xl p-4 shadow-2xl backdrop-blur-sm">
      <p className="text-sm text-zinc-300 leading-snug mb-3">
        Želite li koristiti FetchTube na bosanskom?
      </p>
      <div className="flex gap-2">
        <a
          href="/bs"
          className="flex-1 text-center bg-red-600 hover:bg-red-500 text-white text-sm font-semibold py-2 px-3 rounded-xl transition-colors"
        >
          Pređi na bosanski
        </a>
        <button
          onClick={dismiss}
          className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm py-2 px-3 rounded-xl transition-colors"
        >
          Ostani
        </button>
      </div>
    </div>
  );
}
