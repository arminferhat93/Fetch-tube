import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "YouTube Playlist Downloader — Free ZIP Download | FetchTube" },
    {
      name: "description",
      content:
        "Download entire public YouTube playlists as MP3 or MP4 files, packaged into a ZIP archive. Paste the playlist URL, choose your format, and get all tracks at once.",
    },
    { property: "og:type",         content: "website" },
    { property: "og:url",          content: `${BASE}/youtube-playlist-downloader` },
    { property: "og:title",        content: "YouTube Playlist Downloader — Free | FetchTube" },
    { property: "og:description",  content: "Download entire YouTube playlists as MP3 or MP4. All files are packaged in a single ZIP." },
    { property: "og:site_name",    content: "FetchTube" },
    { name: "twitter:card",        content: "summary" },
    { name: "twitter:title",       content: "YouTube Playlist Downloader — Free | FetchTube" },
    { name: "twitter:description", content: "Download full YouTube playlists as MP3 or MP4 files, delivered as a ZIP archive. Free." },
    { name: "robots",              content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-playlist-downloader` },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/skidanje-youtube-playliste` },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${BASE}/youtube-playlist-downloader` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/youtube-playlist-downloader` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "YouTube Playlist Downloader", item: `${BASE}/youtube-playlist-downloader` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What type of playlist URL does FetchTube accept?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube accepts public YouTube playlists with IDs starting with PL, FL, UU, or LL. Paste the full playlist URL (youtube.com/playlist?list=PL…) or the bare playlist ID directly. Auto-generated YouTube Mixes (IDs starting with RD, OL, or TL) are not supported.",
      },
    },
    {
      "@type": "Question",
      name: "Does the playlist have to be public?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. FetchTube can only download playlists set to Public on YouTube. Private and Unlisted playlists are not accessible. If your playlist is private, go to YouTube Playlist Settings and change the visibility to Public before pasting the URL.",
      },
    },
    {
      "@type": "Question",
      name: "How are playlist files delivered?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "All tracks are downloaded and converted individually on our server, then packaged into a single ZIP archive. When the ZIP is ready, a download link appears. Extract the ZIP on your device to access the individual files.",
      },
    },
    {
      "@type": "Question",
      name: "What happens if some tracks in the playlist fail?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube skips unavailable, private, or removed tracks and continues with the rest. The ZIP will contain the successfully downloaded files. The status page shows how many tracks completed and how many failed.",
      },
    },
    {
      "@type": "Question",
      name: "How long does a full playlist take?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube downloads multiple tracks in parallel. A 10-track playlist typically completes in 15–60 seconds depending on individual track length and server load. Very large playlists (50+ tracks) may take several minutes.",
      },
    },
  ],
};

export default function YouTubePlaylistDownloader() {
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
            <li className="text-zinc-300">Playlist Downloader</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Download YouTube Playlists
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Download entire public YouTube playlists as MP3 audio or MP4 video. All tracks are
            converted in parallel and packaged into a single ZIP file, ready to extract on any
            device.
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
          <h2 className="text-xl font-semibold text-zinc-100">How to Download a YouTube Playlist</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Open the playlist on YouTube", body: "Go to the playlist page on YouTube. Make sure it is set to Public — Private and Unlisted playlists cannot be downloaded." },
              { n: "2", title: "Copy the playlist URL", body: 'Copy the full URL from your browser address bar. It should look like: youtube.com/playlist?list=PL… You can also copy just the playlist ID (the PL… part after "list=").' },
              { n: "3", title: "Paste into FetchTube and choose format", body: 'Go to FetchTube, paste the playlist URL, and select "Audio" for MP3 or "Video" for MP4. Pick your preferred quality.' },
              { n: "4", title: "Wait for the ZIP to be ready", body: "FetchTube downloads all tracks in parallel on the server. Progress is shown while conversion runs. When finished, a download button appears for the ZIP file." },
              { n: "5", title: "Download and extract the ZIP", body: "Click the download button to save the ZIP file. Use your operating system's built-in extractor or an app like 7-Zip to access the individual files." },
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

        {/* Requirements */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-100">Playlist Requirements</h2>
          <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-xl px-4 py-4 space-y-3">
            <p className="text-sm text-zinc-300 font-medium">Supported playlists must:</p>
            <ul className="space-y-2">
              {[
                "Be set to Public on YouTube (not Private or Unlisted)",
                "Have a playlist ID starting with PL, FL, UU, or LL",
                "Contain at least one accessible video",
              ].map((req) => (
                <li key={req} className="flex gap-2 items-start text-sm text-zinc-400">
                  <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                  {req}
                </li>
              ))}
            </ul>
            <p className="text-sm text-zinc-300 font-medium mt-2">Not supported:</p>
            <ul className="space-y-2">
              {[
                "YouTube Mixes and Radio playlists (IDs starting with RD, OL, or TL)",
                "Private or Unlisted playlists",
                "Playlists with no accessible videos",
              ].map((req) => (
                <li key={req} className="flex gap-2 items-start text-sm text-zinc-400">
                  <span className="text-red-500 mt-0.5 flex-shrink-0">✗</span>
                  {req}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* About ZIP */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">About the ZIP Download</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            When downloading a playlist, FetchTube converts each track individually on the server
            and packages them into a ZIP archive. Files inside the ZIP are named after the original
            video titles, with special characters removed for compatibility.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            If some tracks are unavailable, removed, or private, FetchTube skips them and includes
            only the successfully downloaded files. You will see a count of completed and failed
            tracks when the job finishes.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Download links are temporary — files are stored on our server for a short time and
            then deleted. Download and save your ZIP as soon as it is ready.
          </p>
        </section>

        {/* Finding your playlist URL */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">How to Find Your YouTube Playlist URL</h2>
          <ol className="space-y-3">
            {[
              'Sign in to YouTube and click your profile picture → "Your channel" → "Playlists".',
              "Open the playlist you want to download.",
              "Copy the URL from your browser address bar. It will look like: youtube.com/playlist?list=PLxxxxxxxxxxxxxxxx",
              'If the playlist is set to Private, go to "Playlist settings" and change the visibility to Public first.',
            ].map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-zinc-400">
                <span className="text-zinc-600 tabular-nums flex-shrink-0">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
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
              { to: "/youtube-to-mp3", label: "YouTube to MP3", desc: "Download single videos as MP3 audio" },
              { to: "/youtube-to-mp4", label: "YouTube to MP4", desc: "Download single videos in HD quality" },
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
            <li><Link to="/youtube-to-mp4" className="hover:text-zinc-400 transition-colors">YouTube to MP4</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Privacy Policy</Link></li>
          </ul>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
    </div>
  );
}
