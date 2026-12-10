import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "YouTube to MP3 Converter — Free Audio Download | FetchTube" },
    {
      name: "description",
      content:
        "Convert any public YouTube video to MP3 in 128, 192, or 320 kbps. No account needed. Paste the URL, choose your quality, and download the audio file in seconds.",
    },
    { property: "og:type",        content: "website" },
    { property: "og:url",         content: `${BASE}/youtube-to-mp3` },
    { property: "og:title",       content: "YouTube to MP3 Converter — Free | FetchTube" },
    { property: "og:description", content: "Download any public YouTube video as an MP3 file. Choose 128, 192, or 320 kbps quality. Free, no registration." },
    { property: "og:site_name",   content: "FetchTube" },
    { name: "twitter:card",       content: "summary" },
    { name: "twitter:title",      content: "YouTube to MP3 Converter — Free | FetchTube" },
    { name: "twitter:description", content: "Download YouTube audio as MP3 in your chosen bitrate. Free and no account needed." },
    { name: "robots",             content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-to-mp3` },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/youtube-u-mp3` },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${BASE}/youtube-to-mp3` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/youtube-to-mp3` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "YouTube to MP3", item: `${BASE}/youtube-to-mp3` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Does FetchTube work on mobile?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. FetchTube works in any modern browser — including Safari on iPhone and Chrome on Android. No app installation is needed.",
      },
    },
    {
      "@type": "Question",
      name: "What bitrate should I choose?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "192 kbps is a good default for most music. 320 kbps offers the highest quality and is recommended if you plan to keep the file long-term. 128 kbps produces smaller files and is acceptable for speech or podcasts. Keep in mind the final quality cannot exceed the bitrate of the original YouTube upload.",
      },
    },
    {
      "@type": "Question",
      name: "Can I convert age-restricted or private YouTube videos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. FetchTube only supports publicly accessible videos. Age-restricted, private, and members-only videos cannot be downloaded.",
      },
    },
    {
      "@type": "Question",
      name: "How long does the conversion take?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Most videos complete within a few seconds. Longer videos may take up to 30 seconds. Conversion happens on our server and begins immediately after you click Download.",
      },
    },
    {
      "@type": "Question",
      name: "Is the download link permanent?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Download links are temporary. Files are stored briefly on our server for delivery and then removed. Save your file as soon as it is ready.",
      },
    },
  ],
};

export default function YouTubeToMp3() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      {/* Ambient glow */}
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
            <li className="text-zinc-300">YouTube to MP3</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Convert YouTube Videos to MP3
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Save the audio from any public YouTube video as an MP3 file. No account, no software,
            no subscription — paste the URL, pick a quality, and download.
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
          <h2 className="text-xl font-semibold text-zinc-100">How to Download YouTube Audio as MP3</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Copy the YouTube video URL", body: "Open the video on YouTube. Click the Share button below the player and copy the short youtu.be/… link. The full youtube.com/watch?v=… address also works, as do bare 11-character video IDs." },
              { n: "2", title: "Paste the URL into FetchTube", body: 'Go to the FetchTube homepage and paste the URL into the input field. Select the "Audio" format.' },
              { n: "3", title: "Choose your bitrate", body: "Pick 128, 192, or 320 kbps depending on the quality you need. 192 kbps is a sensible default for most music." },
              { n: "4", title: "Download your MP3", body: 'Click the "Download" button. The conversion usually completes within a few seconds. When ready, a download link appears — click it to save the MP3 to your device.' },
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

        {/* Bitrate section */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-100">Choosing Your MP3 Audio Quality</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP3 bitrate controls how much audio data is stored per second. Higher bitrate = more
            detail and larger file. Lower bitrate = smaller file with some quality loss.
          </p>
          <div className="space-y-3">
            {[
              { label: "128 kbps", badge: "Compact", desc: "Smaller files. Acceptable for speech, podcasts, and casual listening. Audible compression artefacts on complex music." },
              { label: "192 kbps", badge: "Recommended", desc: "Good balance of quality and file size. Suitable for most music on everyday speakers and earbuds.", highlight: true },
              { label: "320 kbps", badge: "Best quality", desc: "Maximum MP3 quality. Recommended for music you plan to keep long-term or listen to on high-quality equipment." },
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
          <p className="text-xs text-zinc-500 leading-relaxed">
            Note: Selecting a higher bitrate cannot improve a low-quality original upload. The output
            quality is limited by the source video on YouTube.
          </p>
        </section>

        {/* Supported URL formats */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Supported YouTube URL Formats</h2>
          <p className="text-sm text-zinc-400">FetchTube accepts the following inputs:</p>
          <ul className="space-y-2">
            {[
              { example: "https://youtube.com/watch?v=dQw4w9WgXcQ", label: "Full watch URL" },
              { example: "https://youtu.be/dQw4w9WgXcQ", label: "Short share URL" },
              { example: "https://youtube.com/shorts/dQw4w9WgXcQ", label: "YouTube Shorts URL" },
              { example: "dQw4w9WgXcQ", label: "Bare 11-character video ID" },
              { example: "Multiple IDs separated by commas or line breaks", label: "Batch (up to several videos)" },
            ].map((u) => (
              <li key={u.label} className="flex gap-3 items-start text-sm">
                <span className="text-red-500 mt-0.5 flex-shrink-0">✓</span>
                <span>
                  <code className="text-zinc-300 font-mono text-xs bg-zinc-800/80 px-1.5 py-0.5 rounded">{u.example}</code>
                  {" "}<span className="text-zinc-500">— {u.label}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-zinc-400">
            To download an entire playlist,{" "}
            <Link to="/youtube-playlist-downloader" className="text-red-400 hover:text-red-300 underline underline-offset-2">
              use the playlist downloader
            </Link>
            .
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

        {/* Related links */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Other FetchTube Tools</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { to: "/youtube-to-mp4", label: "YouTube to MP4", desc: "Download videos in 720p, 1080p, or 1440p" },
              { to: "/youtube-playlist-downloader", label: "Playlist Downloader", desc: "Save entire playlists as a ZIP archive" },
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
            <li><Link to="/youtube-to-mp4" className="hover:text-zinc-400 transition-colors">YouTube to MP4</Link></li>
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
