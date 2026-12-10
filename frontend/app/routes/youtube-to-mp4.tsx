import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "YouTube to MP4 Downloader — Free Video Download | FetchTube" },
    {
      name: "description",
      content:
        "Download any public YouTube video as an MP4 file in 720p, 1080p, or 1440p. No account required. Paste the URL, pick your resolution, and save the video in seconds.",
    },
    { property: "og:type",         content: "website" },
    { property: "og:url",          content: `${BASE}/youtube-to-mp4` },
    { property: "og:title",        content: "YouTube to MP4 Downloader — Free | FetchTube" },
    { property: "og:description",  content: "Download YouTube videos as MP4 in 720p, 1080p, or 1440p. Free, no registration." },
    { property: "og:site_name",    content: "FetchTube" },
    { name: "twitter:card",        content: "summary" },
    { name: "twitter:title",       content: "YouTube to MP4 Downloader — Free | FetchTube" },
    { name: "twitter:description", content: "Save YouTube videos as MP4 in HD quality. Free and no account required." },
    { name: "robots",              content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-to-mp4` },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/youtube-u-mp4` },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${BASE}/youtube-to-mp4` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/youtube-to-mp4` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "YouTube to MP4", item: `${BASE}/youtube-to-mp4` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What resolution should I choose?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "1080p Full HD is the most practical choice for most users — sharp on any screen and reasonable in file size. Choose 720p for smaller files or 1440p if you have a high-resolution display and want maximum detail. Note that the available resolution is limited by the original upload on YouTube.",
      },
    },
    {
      "@type": "Question",
      name: "What codec does the MP4 use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube delivers H.264 (AVC) video with AAC audio inside an MP4 container — the most compatible combination. It plays natively on Windows, macOS, iOS, Android, and in all major browsers without additional software.",
      },
    },
    {
      "@type": "Question",
      name: "Can I download YouTube Shorts as MP4?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Paste a YouTube Shorts URL (youtube.com/shorts/…) into FetchTube and select Video format. The file will download as a standard vertical MP4.",
      },
    },
    {
      "@type": "Question",
      name: "Why is 1440p not available for my video?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Not all YouTube videos are uploaded in 1440p. If the original creator only uploaded at 1080p or lower, FetchTube will download the best available resolution up to 1440p. Selecting a higher resolution than the source does not improve quality.",
      },
    },
    {
      "@type": "Question",
      name: "Is FetchTube free for video downloads?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. FetchTube is free for both audio and video downloads with no registration required.",
      },
    },
  ],
};

export default function YouTubeToMp4() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-48 w-96 h-96 rounded-full bg-red-700/10 blur-3xl" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 rounded-full bg-red-900/10 blur-3xl" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 py-12 space-y-10">

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-zinc-500">
            <li><Link to="/" className="hover:text-zinc-300 transition-colors">FetchTube</Link></li>
            <li aria-hidden="true">›</li>
            <li className="text-zinc-300">YouTube to MP4</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Download YouTube Videos as MP4
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Save any public YouTube video as an MP4 file in HD quality. Choose your resolution,
            click Download, and get a universally compatible video file — no account needed.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold px-5 py-3 rounded-xl transition-colors shadow-lg shadow-red-500/15"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Open FetchTube Downloader
          </Link>
        </header>

        {/* How-to */}
        <section className="space-y-5">
          <h2 className="text-xl font-semibold text-zinc-100">How to Download a YouTube Video as MP4</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Copy the video URL", body: 'Open the YouTube video and click "Share" → "Copy link". You can also copy the address bar URL or just the 11-character video ID.' },
              { n: "2", title: 'Paste the URL and select "Video"', body: 'Go to FetchTube, paste the link, and choose "Video" as the format.' },
              { n: "3", title: "Select your resolution", body: "Choose 720p, 1080p, or 1440p. 1080p Full HD is the most common choice and plays on any screen." },
              { n: "4", title: "Download the MP4", body: 'Click "Download". When conversion is complete, a save link appears. Click it to download the MP4 to your device.' },
            ].map((step) => (
              <li key={step.n} className="flex gap-4">
                <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-red-600/15 border border-red-500/20 text-red-400 text-xs font-bold flex items-center justify-center">
                  {step.n}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200 mb-1">{step.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Resolution options */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-100">Video Resolution Options</h2>
          <div className="space-y-3">
            {[
              { label: "720p HD", badge: "Compact", desc: "Standard HD — good quality on most screens with smaller file sizes. A practical choice for mobile viewing or limited storage." },
              { label: "1080p Full HD", badge: "Recommended", desc: "Full HD — sharp on laptops, monitors, and TVs. The right choice for most music videos, tutorials, and general content.", highlight: true },
              { label: "1440p QHD", badge: "Highest quality", desc: "Quad HD — highest available resolution on FetchTube. Best for large monitors and high-resolution displays. Significantly larger file size." },
            ].map((opt) => (
              <div
                key={opt.label}
                className={`rounded-xl px-4 py-3 border ${opt.highlight ? "border-red-500/20 bg-red-500/5" : "border-zinc-800 bg-zinc-900/50"}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-zinc-200">{opt.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${opt.highlight ? "bg-red-600/20 text-red-400" : "bg-zinc-800 text-zinc-400"}`}>
                    {opt.badge}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{opt.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About MP4 */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">About the MP4 Format</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP4 (MPEG-4 Part 14) is the most widely supported video container format. FetchTube
            delivers videos as H.264 (AVC) video combined with AAC audio — the standard pairing
            for maximum device compatibility.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP4 files play natively on Windows Media Player, QuickTime on macOS and iOS, all
            Android media apps, VLC, and directly in Chrome, Firefox, Safari, and Edge without
            additional codecs or plugins.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            If you only need the audio, use the{" "}
            <Link to="/youtube-to-mp3" className="text-red-400 hover:text-red-300 underline underline-offset-2">
              YouTube to MP3 converter
            </Link>{" "}
            instead — the file will be much smaller.
          </p>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-100">Frequently Asked Questions</h2>
          <dl className="space-y-4">
            {FAQ_LD.mainEntity.map((item) => (
              <div key={item.name} className="bg-zinc-900/60 border border-zinc-800/70 rounded-xl px-4 py-3 space-y-1">
                <dt className="text-sm font-semibold text-zinc-200">{item.name}</dt>
                <dd className="text-sm text-zinc-400 leading-relaxed">{item.acceptedAnswer.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Related */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Other FetchTube Tools</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { to: "/youtube-to-mp3", label: "YouTube to MP3", desc: "Download audio in 128, 192, or 320 kbps" },
              { to: "/youtube-playlist-downloader", label: "Playlist Downloader", desc: "Download entire playlists as a ZIP archive" },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 rounded-xl px-4 py-3 transition-colors"
              >
                <span className="text-sm font-semibold text-zinc-200">{link.label}</span>
                <p className="text-xs text-zinc-500 mt-0.5">{link.desc}</p>
              </Link>
            ))}
          </div>
        </section>

      </div>

      <footer className="relative text-center py-8 text-xs text-zinc-600 border-t border-zinc-900 space-y-2">
        <p>Only download content you have the rights to use.</p>
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <li><Link to="/" className="hover:text-zinc-400 transition-colors">Home</Link></li>
            <li><Link to="/youtube-to-mp3" className="hover:text-zinc-400 transition-colors">YouTube to MP3</Link></li>
            <li><Link to="/youtube-playlist-downloader" className="hover:text-zinc-400 transition-colors">Playlist Downloader</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Privacy Policy</Link></li>
          </ul>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
    </div>
  );
}
