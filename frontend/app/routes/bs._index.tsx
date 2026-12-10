import { useState } from "react";
import { getDownloadUrl, type DownloadMode } from "~/lib/api";
import { useDownload, BS_MESSAGES } from "~/lib/useDownload";
import FetchTubeLogo from "~/components/Logo";
import { Spinner } from "~/components/Spinner";
import { StatusBadge } from "~/components/StatusBadge";
import { ToggleGroup } from "~/components/ToggleGroup";
import { FaqItem } from "~/components/FaqItem";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

const SEO_TITLE       = "FetchTube – Besplatni YouTube Downloader | MP3 i MP4";
const SEO_DESCRIPTION = "Skinite video ili pjesmu sa YouTube besplatno. Zalijepite link, odaberite MP3 ili MP4 format i preuzmite. Podržava playliste. Bez registracije.";
const SEO_KEYWORDS    = "youtube downloader, skinuti video sa youtube, skidanje videa sa youtube, youtube u mp3, youtube u mp4, skidanje muzike sa youtube, youtube mp3 konverter, youtube video download, besplatni downloader";

export function links() {
  return [{ rel: "canonical", href: `${BASE}/bs` }];
}

export function meta() {
  return [
    { title: SEO_TITLE },
    { name: "description",        content: SEO_DESCRIPTION },
    { name: "keywords",           content: SEO_KEYWORDS },
    { name: "robots",             content: "index, follow" },
    { name: "author",             content: import.meta.env.VITE_CREATED_BY ?? "FetchTube" },

    { property: "og:type",        content: "website" },
    { property: "og:url",         content: `${BASE}/bs` },
    { property: "og:site_name",   content: "FetchTube" },
    { property: "og:title",       content: SEO_TITLE },
    { property: "og:description", content: SEO_DESCRIPTION },
    { property: "og:locale",      content: "bs_BA" },

    { name: "twitter:card",        content: "summary" },
    { name: "twitter:title",       content: SEO_TITLE },
    { name: "twitter:description", content: SEO_DESCRIPTION },

    // Hreflang
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA",    href: `${BASE}/bs` },
    { tagName: "link", rel: "alternate", hrefLang: "en",       href: BASE },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: BASE },
  ];
}

const JSON_LD_WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FetchTube",
  url: `${BASE}/bs`,
  description: SEO_DESCRIPTION,
  inLanguage: "bs",
};

const JSON_LD_APP = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "FetchTube",
  url: `${BASE}/bs`,
  description: "Besplatan alat za skidanje YouTube videa u MP3 i MP4 formatu. Bez registracije, bez ograničenja.",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  inLanguage: "bs",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Skidanje YouTube videa u MP3",
    "Skidanje YouTube videa u MP4",
    "Preuzimanje cijelih YouTube playlista",
    "Nije potrebna registracija",
    "Besplatno korištenje",
  ],
};

const JSON_LD_FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Kako skinuti YouTube video u MP3?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Zalijepite URL ili ID YouTube videa u FetchTube, odaberite Audio format, izaberite željeni bitrate (128, 192 ili 320 kbps) i kliknite Skini. Vaš MP3 bit će spreman za nekoliko sekundi.",
      },
    },
    {
      "@type": "Question",
      name: "Kako preuzeti YouTube playlistu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kopirajte URL playliste s YouTube-a (mora biti javna i počinjati s PL, FL, UU ili LL) i zalijepite u FetchTube. Sve pjesme ili videozapisi bit će skinuti i spakovani u ZIP fajl.",
      },
    },
    {
      "@type": "Question",
      name: "Je li FetchTube besplatan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Da, FetchTube je potpuno besplatan. Nije potreban nalog, registracija ni pretplata.",
      },
    },
    {
      "@type": "Question",
      name: "Koje formate podržava FetchTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube podržava MP3 (samo audio, do 320 kbps) i MP4 (video, do 1440p). Pojedinačni videi se skidaju kao zasebni fajlovi, a playliste se pakuju u ZIP arhivu.",
      },
    },
    {
      "@type": "Question",
      name: "Zašto moje skidanje nije uspjelo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Skidanje može biti neuspješno ako je video privatan, ima dobno ograničenje ili je uklonjen s YouTube-a. FetchTube podržava samo javno dostupan sadržaj. Ako javni video ipak ne radi, pokušajte ponovo nakon nekoliko sekundi – privremeni problemi se obično brzo rješavaju.",
      },
    },
  ],
};

const BS_STATUS_LABELS = {
  waiting:   "U redu",
  active:    "Obrađuje se",
  completed: "Završeno",
  failed:    "Greška",
} as const;

/* ── Video guide (Bosnian) ───────────────────────────────────── */

const BS_VIDEO_STEPS = [
  {
    number: "1",
    title: "Otvorite video na YouTube",
    steps: [
      "Pronađite video koji želite skinuti na youtube.com.",
      "Uvjerite se da je video javan – privatni ili dobno ograničeni videi se ne mogu skinuti.",
    ],
  },
  {
    number: "2",
    title: "Kopirajte link za dijeljenje",
    steps: [
      'Kliknite dugme "Dijeli" ispod videa (ikona strelice).',
      'U dijalogu kliknite "Kopiraj link" – dobivate kratki youtu.be/... link.',
      "Zalijepite taj link u polje za unos iznad.",
    ],
    highlight: "URL iz adresne trake (youtube.com/watch?v=...) isto funkcioniše, ali link za dijeljenje je pouzdaniji. Ako jedno ne radi, probajte drugo.",
  },
  {
    number: "3",
    title: "Odaberite format i skinite",
    steps: [
      'Odaberite "Audio" za MP3 ili "Video" za MP4.',
      "Izaberite željeni kvalitet (bitrate za audio, rezoluciju za video).",
      'Kliknite "Skini" – fajl će biti spreman za nekoliko sekundi.',
    ],
  },
];

function BsVideoGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-2xl overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setOpen((v) => !v); }}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-zinc-800/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-red-600/10 border border-red-500/15 flex items-center justify-center flex-shrink-0">
            <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 10l4.553-2.069A1 1 0 0121 8.883v6.234a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">Kako skinuti pojedinačni video</h2>
            <p className="text-xs text-zinc-500 mt-0.5">Koristite link za dijeljenje ako URL iz adresne trake ne radi</p>
          </div>
        </div>
        <svg
          className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div
        className="px-5 pb-6 space-y-6 border-t border-zinc-800/60 pt-5"
        style={{ display: open ? undefined : "none" }}
      >
        {BS_VIDEO_STEPS.map((section) => (
          <div key={section.number} className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-red-600/15 border border-red-500/20 text-red-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {section.number}
              </div>
              <h3 className="text-sm font-semibold text-zinc-200">{section.title}</h3>
            </div>
            <ol className="space-y-2 ml-8">
              {section.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-xs text-zinc-400 leading-relaxed">
                  <span className="text-zinc-600 tabular-nums flex-shrink-0 w-4">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {section.highlight && (
              <div className="ml-8 flex items-start gap-2 bg-red-500/5 border border-red-500/15 rounded-lg px-3 py-2.5">
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <p className="text-xs text-red-300">{section.highlight}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Playlist guide (Bosnian) ────────────────────────────────── */

const BS_PLAYLIST_STEPS = [
  {
    number: "1",
    title: "Napravite YouTube playlistu",
    steps: [
      "Otvorite YouTube i prijavite se na Google nalog.",
      'Kliknite na video koji želite dodati. Ispod videa kliknite dugme "Sačuvaj" (ikona markera).',
      'U iskočnom prozoru kliknite "+ Napravi novu playlistu".',
      'Dajte playlisti naziv (npr. "Moja muzika") i kliknite Napravi.',
    ],
  },
  {
    number: "2",
    title: "Dodajte pjesme u playlistu",
    steps: [
      "Pronađite video ili pjesmu na YouTube-u.",
      'Kliknite na izbornik s tri tačke (⋮) pored naslova videa, zatim odaberite "Sačuvaj u playlistu".',
      "Označite kvadratić pored naziva vaše playliste. Pjesma je dodana.",
      "Ponovite za sve željene pjesme – nema ograničenja.",
    ],
  },
  {
    number: "3",
    title: "Postavite playlistu na javnu",
    steps: [
      'Idite na stranicu playliste (kliknite profilnu sliku → "Vaš kanal" → "Playliste").',
      "Kliknite na playlistu koju ste napravili.",
      'Kliknite na ikonu olovke ili izbornik s tri tačke → "Postavke playliste".',
      'Pod Vidljivost odaberite "Javno". Privatne playliste se ne mogu skinuti.',
      'Kliknite "Sačuvaj".',
    ],
  },
  {
    number: "4",
    title: "Kopirajte ID playliste",
    steps: [
      "Otvorite svoju playlistu na YouTube-u. Pogledajte URL u adresnoj traci.",
      "URL izgleda ovako: youtube.com/playlist?list=PLxxxxxxxxxxxxxxxx",
      'ID playliste je dio iza "list=" – npr.: PLxxxxxxxxxxxxxxxx',
      "Kopirajte taj ID (ili cijeli URL) i zalijepite u polje za unos iznad.",
    ],
    highlight: "Napomena: Možete zalijepiti cijeli URL – aplikacija automatski izvlači ID.",
  },
];

function BsPlaylistGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-2xl overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setOpen((v) => !v); }}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-zinc-800/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-red-600/10 border border-red-500/15 flex items-center justify-center flex-shrink-0">
            <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">Kako pripremiti YouTube playlistu</h2>
            <p className="text-xs text-zinc-500 mt-0.5">Vodič korak po korak za nove korisnike</p>
          </div>
        </div>
        <svg
          className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div
        className="px-5 pb-6 space-y-6 border-t border-zinc-800/60 pt-5"
        style={{ display: open ? undefined : "none" }}
      >
        {BS_PLAYLIST_STEPS.map((section) => (
          <div key={section.number} className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-red-600/15 border border-red-500/20 text-red-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {section.number}
              </div>
              <h3 className="text-sm font-semibold text-zinc-200">{section.title}</h3>
            </div>
            <ol className="space-y-2 ml-8">
              {section.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-xs text-zinc-400 leading-relaxed">
                  <span className="text-zinc-600 tabular-nums flex-shrink-0 w-4">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {section.highlight && (
              <div className="ml-8 flex items-start gap-2 bg-red-500/5 border border-red-500/15 rounded-lg px-3 py-2.5">
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <p className="text-xs text-red-300">{section.highlight}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────── */

export default function BsHome() {
  const {
    input, setInput,
    mode, setMode,
    bitrate, setBitrate,
    quality, setQuality,
    formState,
    jobId,
    jobStatus,
    inputError, setInputError,
    handleSubmit,
    handleReset,
    busy,
    progress,
  } = useDownload(BS_MESSAGES);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-48 w-96 h-96 rounded-full bg-red-700/10 blur-3xl" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 rounded-full bg-red-900/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-red-600/5 blur-3xl" />
      </div>

      <main className="relative flex-1 flex flex-col items-center justify-center px-4 py-16 gap-8">

        {/* Hero */}
        <header className="text-center space-y-4 max-w-lg">
          <div role="img" aria-label="FetchTube logo">
            <FetchTubeLogo height="80%" />
          </div>
          <h1 className="text-xl font-bold text-zinc-100 tracking-tight">
            Skinite YouTube video u MP3 ili MP4
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Zalijepite YouTube link, odaberite{" "}
            <span className="text-zinc-300 font-medium">MP3</span> ili{" "}
            <span className="text-zinc-300 font-medium">MP4</span> format i preuzmite video ili pjesmu besplatno.
          </p>
          {/* Capability pills */}
          <div className="flex flex-wrap justify-center gap-2 pt-1" aria-label="Podržani formati">
            <span className="inline-flex items-center gap-1.5 bg-zinc-800/70 border border-zinc-700/60 rounded-full px-3 py-1 text-xs text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
              MP3 · 128 / 192 / 320 kbps
            </span>
            <span className="inline-flex items-center gap-1.5 bg-zinc-800/70 border border-zinc-700/60 rounded-full px-3 py-1 text-xs text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
              MP4 · 720p / 1080p / 1440p
            </span>
            <span className="inline-flex items-center gap-1.5 bg-zinc-800/70 border border-zinc-700/60 rounded-full px-3 py-1 text-xs text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
              Playliste → ZIP
            </span>
          </div>
        </header>

        {/* Form card */}
        <div className="w-full max-w-lg">
          <form
            onSubmit={handleSubmit}
            className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-2xl backdrop-blur-sm space-y-5"
          >
            {/* URL input */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-300">YouTube link ili ID</label>
              <textarea
                value={input}
                onChange={(e) => { setInput(e.target.value); setInputError(null); }}
                placeholder={"https://youtube.com/watch?v=...\nhttps://youtube.com/playlist?list=PL...\ndQw4w9WgXcQ, ScMzIvxBSi4"}
                rows={3}
                disabled={busy}
                className={`w-full bg-zinc-950/80 border rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-700
                  resize-none outline-none font-mono leading-relaxed
                  transition-all duration-200
                  focus:border-red-500/50 focus:ring-2 focus:ring-red-500/10
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${inputError ? "border-red-500/60" : "border-zinc-700/80"}`}
              />
              {inputError && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <span>✕</span> {inputError}
                </p>
              )}
            </div>

            {/* Mode */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-300">Format</label>
              <ToggleGroup
                value={mode}
                onChange={setMode}
                disabled={busy}
                options={[
                  {
                    value: "audio" as DownloadMode,
                    label: "Audio",
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                    ),
                  },
                  {
                    value: "video" as DownloadMode,
                    label: "Video",
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M15 10l4.553-2.069A1 1 0 0121 8.883v6.234a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    ),
                  },
                ]}
              />
            </div>

            {/* Quality */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-300">
                {mode === "audio" ? "Kvalitet zvuka" : "Kvalitet videa"}
              </label>
              {mode === "audio" ? (
                <>
                  <ToggleGroup
                    value={String(bitrate) as "128" | "192" | "320"}
                    onChange={(v) => setBitrate(Number(v))}
                    disabled={busy}
                    options={[
                      { value: "128", label: "128 kbps" },
                      { value: "192", label: "192 kbps" },
                      { value: "320", label: "320 kbps" },
                    ]}
                  />
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {bitrate === 128 && "Dobro za podcaste i govor. Manja veličina fajla."}
                    {bitrate === 192 && "Uravnotežen kvalitet za svakodnevnu muziku. Preporučeno."}
                    {bitrate === 320 && "Najbolji kvalitet za muziku. Veći fajl."}
                  </p>
                </>
              ) : (
                <>
                  <ToggleGroup
                    value={String(quality) as "720" | "1080" | "1440"}
                    onChange={(v) => setQuality(Number(v))}
                    disabled={busy}
                    options={[
                      { value: "720",  label: "720p HD"       },
                      { value: "1080", label: "1080p Full HD" },
                      { value: "1440", label: "1440p QHD"    },
                    ]}
                  />
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {quality === 720  && "Standardni HD. Manji fajl, pogodan za mobilne uređaje."}
                    {quality === 1080 && "Full HD. Najbolji omjer kvaliteta i veličine. Preporučeno."}
                    {quality === 1440 && "Quad HD. Najveća oštrina; znatno veći fajl."}
                  </p>
                </>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="w-full flex items-center justify-center gap-2.5
                bg-red-600 hover:bg-red-500 active:bg-red-700
                disabled:bg-zinc-800 disabled:text-zinc-600
                text-white font-semibold py-3.5 rounded-xl
                transition-all duration-200
                shadow-lg shadow-red-500/10 hover:shadow-red-500/20
                disabled:shadow-none disabled:cursor-not-allowed"
            >
              {formState === "submitting" ? (
                <><Spinner /> Pokretanje…</>
              ) : formState === "polling" ? (
                <><Spinner /> Preuzimanje…</>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Skini
                </>
              )}
            </button>
          </form>

          {/* Job status card */}
          {jobId && (
            <div className="mt-3 bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-2xl backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-300">Vaše preuzimanje</span>
                <StatusBadge status={jobStatus?.status ?? "waiting"} labels={BS_STATUS_LABELS} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>
                    {!jobStatus && "Povezivanje…"}
                    {jobStatus?.status === "waiting"   && "U redu čekanja…"}
                    {jobStatus?.status === "active"    && "Preuzimanje zapisa…"}
                    {jobStatus?.status === "completed" && "Svi zapisi preuzeti"}
                    {jobStatus?.status === "failed"    && "Preuzimanje nije uspjelo"}
                  </span>
                  <span className="tabular-nums">{progress}%</span>
                </div>
                <div className="relative h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  {(formState === "polling" && (jobStatus?.status === "waiting" || !jobStatus)) && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-zinc-600 to-transparent animate-shimmer" />
                  )}
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Completed actions */}
              {formState === "completed" && (
                <div className="flex gap-3 pt-1">
                  <a
                    href={getDownloadUrl(jobId)}
                    download
                    className="flex-1 flex items-center justify-center gap-2
                      bg-green-600 hover:bg-green-500 text-white font-semibold
                      py-2.5 rounded-xl transition-all duration-200
                      shadow-lg shadow-green-500/15 hover:shadow-green-500/25"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {jobStatus?.isZip === false ? "Preuzmi fajl" : "Preuzmi ZIP"}
                  </a>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2.5 rounded-xl text-sm text-zinc-400
                      hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 transition-colors"
                  >
                    Novo preuzimanje
                  </button>
                </div>
              )}

              {/* Failed actions */}
              {formState === "failed" && (
                <div className="space-y-3 pt-1">
                  <div className="bg-red-500/5 border border-red-500/15 rounded-xl px-4 py-3 space-y-2">
                    <p className="text-sm text-red-400">
                      {jobStatus?.error ?? "Došlo je do nepoznate greške."}
                    </p>
                    {jobStatus?.errorCode === "VIDEO_PRIVATE" && (
                      <p className="text-xs text-zinc-500">Video je na YouTube-u označen kao privatan. Moguće je skinuti samo javno dostupne videozapise.</p>
                    )}
                    {jobStatus?.errorCode === "AGE_RESTRICTED" && (
                      <p className="text-xs text-zinc-500">Videozapisi s dobnim ograničenjem zahtijevaju YouTube nalog i ne mogu se skinuti ovdje.</p>
                    )}
                    {jobStatus?.errorCode === "VIDEO_UNAVAILABLE" && (
                      <p className="text-xs text-zinc-500">Video možda nije dostupan u vašoj regiji ili je uklonjen s YouTube-a.</p>
                    )}
                    {jobStatus?.errorCode === "RATE_LIMITED" && (
                      <p className="text-xs text-zinc-500">YouTube privremeno ograničava pristup s našeg servera. Pričekajte minutu i pokušajte ponovo.</p>
                    )}
                    {jobStatus?.errorCode === "BOT_DETECTION" && (
                      <p className="text-xs text-zinc-500">YouTube je detektovao sumnjiv pristup. Pokušajte ponovo za koji trenutak – obično se brzo razriješi.</p>
                    )}
                    {(!jobStatus?.errorCode || jobStatus.errorCode === "UNKNOWN") && (
                      <p className="text-xs text-zinc-500">Ako se ovo ponavlja, video možda nije javno dostupan. Provjerite link ili pokušajte s drugim videom.</p>
                    )}
                  </div>
                  <button
                    onClick={handleReset}
                    className="w-full py-2.5 rounded-xl text-sm text-zinc-400
                      hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 transition-colors"
                  >
                    Pokušaj ponovo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* How it works */}
        {formState === "idle" && !jobId && (
          <div className="w-full max-w-lg mt-2">
            <p className="text-xs text-zinc-600 text-center mb-4 uppercase tracking-widest font-medium">
              Kako to funkcioniše
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { step: "1", title: "Zalijepite link",    desc: "Video, playlist ili sam ID" },
                { step: "2", title: "Odaberite format",   desc: "MP3 audio ili MP4 video" },
                { step: "3", title: "Skinite",            desc: "Jedan fajl ili cijeli ZIP" },
              ].map((s) => (
                <div
                  key={s.step}
                  className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3.5 text-center space-y-1"
                >
                  <div className="w-7 h-7 rounded-lg bg-red-600/10 border border-red-500/15 text-red-500 text-xs font-bold flex items-center justify-center mx-auto">
                    {s.step}
                  </div>
                  <h3 className="text-xs font-semibold text-zinc-300">{s.title}</h3>
                  <p className="text-xs text-zinc-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help panels */}
        <div className="w-full max-w-lg space-y-3">
          <BsVideoGuide />
          <BsPlaylistGuide />
        </div>

        {/* Internal navigation */}
        <nav aria-label="FetchTube vodiči" className="w-full max-w-lg">
          <p className="text-xs text-zinc-600 text-center mb-3 uppercase tracking-widest font-medium">
            Detaljni vodiči
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { to: "/bs/youtube-u-mp3",                  label: "YouTube u MP3",       desc: "Kvalitet zvuka" },
              { to: "/bs/youtube-u-mp4",                  label: "YouTube u MP4",       desc: "Opcije rezolucije" },
              { to: "/bs/skidanje-youtube-playliste",     label: "Skidanje playliste",  desc: "ZIP arhiva" },
            ].map((link) => (
              <a
                key={link.to}
                href={link.to}
                className="bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 rounded-xl p-3.5 text-center space-y-1 transition-colors"
              >
                <span className="text-xs font-semibold text-zinc-300 block">{link.label}</span>
                <span className="text-xs text-zinc-600 block">{link.desc}</span>
              </a>
            ))}
          </div>
        </nav>

        {/* FAQ */}
        <section aria-labelledby="faq-naslov" className="w-full max-w-lg">
          <p id="faq-naslov" className="text-xs text-zinc-600 text-center mb-4 uppercase tracking-widest font-medium">
            Često postavljana pitanja
          </p>
          <div className="space-y-2">
            {JSON_LD_FAQ.mainEntity.map((item, i) => (
              <FaqItem key={i} question={item.name} answer={item.acceptedAnswer.text} />
            ))}
          </div>
        </section>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_WEBSITE) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_APP) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_FAQ) }} />

      <footer className="relative text-center py-8 text-xs text-zinc-600 border-t border-zinc-900 space-y-2">
        <p>Preuzimajte samo sadržaj za koji imate prava korištenja.</p>
        <nav aria-label="Navigacija u podnožju">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 mb-2">
            <li><a href="/bs/youtube-u-mp3" className="hover:text-zinc-400 transition-colors">YouTube u MP3</a></li>
            <li><a href="/bs/youtube-u-mp4" className="hover:text-zinc-400 transition-colors">YouTube u MP4</a></li>
            <li><a href="/bs/skidanje-youtube-playliste" className="hover:text-zinc-400 transition-colors">Skidanje playliste</a></li>
            <li><a href="/privacy-policy" className="hover:text-zinc-400 transition-colors" hrefLang="en">Privacy Policy</a></li>
            <li><a href="/terms-of-service" className="hover:text-zinc-400 transition-colors" hrefLang="en">Terms of Service</a></li>
            <li><a href="/" className="hover:text-zinc-400 transition-colors" hrefLang="en">English</a></li>
          </ul>
        </nav>
        <p>
          Napravio{" "}
          <span className="text-zinc-400 font-medium">{import.meta.env.VITE_CREATED_BY}</span>
          {" · "}
          Pronašli ste grešku?{" "}
          <a
            href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`}
            className="text-red-500 hover:text-red-400 transition-colors underline underline-offset-2"
          >
            Prijavite problem
          </a>
        </p>
      </footer>
    </div>
  );
}
