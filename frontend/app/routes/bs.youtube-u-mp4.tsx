import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "YouTube u MP4 — Besplatno Skidanje Videa | FetchTube" },
    {
      name: "description",
      content:
        "Skinite bilo koji javni YouTube videozapis kao MP4 fajl u 720p, 1080p ili 1440p. Bez registracije. Zalijepite link, odaberite rezoluciju i sačuvajte video za nekoliko sekundi.",
    },
    { property: "og:type",         content: "website" },
    { property: "og:url",          content: `${BASE}/bs/youtube-u-mp4` },
    { property: "og:title",        content: "YouTube u MP4 — Besplatno | FetchTube" },
    { property: "og:description",  content: "Preuzmite YouTube videozapise kao MP4 u 720p, 1080p ili 1440p. Besplatno, bez registracije." },
    { property: "og:site_name",    content: "FetchTube" },
    { name: "twitter:card",        content: "summary" },
    { name: "twitter:title",       content: "YouTube u MP4 — Besplatno | FetchTube" },
    { name: "twitter:description", content: "Skinite YouTube videozapise kao MP4 u HD kvalitetu. Besplatno i bez naloga." },
    { name: "robots",              content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/youtube-u-mp4` },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-to-mp4` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/bs/youtube-u-mp4` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "FetchTube Bosanski", item: `${BASE}/bs` },
    { "@type": "ListItem", position: 3, name: "YouTube u MP4", item: `${BASE}/bs/youtube-u-mp4` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Koju rezoluciju da odaberem?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "1080p Full HD je najpraktičniji izbor za većinu korisnika — oštro na svakom ekranu i razumno po veličini fajla. Odaberite 720p za manje fajlove ili 1440p ako imate ekran visoke rezolucije. Napominjemo da dostupna rezolucija ovisi o originalnom uploadu na YouTubeu.",
      },
    },
    {
      "@type": "Question",
      name: "Koji kodek koristi MP4 fajl?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube isporučuje H.264 (AVC) video s AAC audiom unutar MP4 kontejnera — najkompatibilnija kombinacija. Reproducira se nativno na Windowsu, macOSu, iOSu, Androidu i u svim glavnim pregledačima bez dodatnog softvera.",
      },
    },
    {
      "@type": "Question",
      name: "Mogu li skinuti YouTube Shorts kao MP4?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Da. Zalijepite YouTube Shorts URL (youtube.com/shorts/…) u FetchTube i odaberite format Video. Fajl će se preuzeti kao standardni vertikalni MP4.",
      },
    },
    {
      "@type": "Question",
      name: "Zašto 1440p nije dostupno za moj video?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nisu svi YouTube videozapisi uploadani u 1440p. Ako je originalni kreator uploadao samo u 1080p ili manje, FetchTube će preuzeti najboljú dostupnu rezoluciju do 1440p. Odabir više rezolucije od izvora ne poboljšava kvalitet.",
      },
    },
    {
      "@type": "Question",
      name: "Je li FetchTube besplatan za preuzimanje videa?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Da. FetchTube je besplatan za preuzimanje i audio i video sadržaja bez potrebe za registracijom.",
      },
    },
  ],
};

export default function BsYouTubeUMp4() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-48 w-96 h-96 rounded-full bg-red-700/10 blur-3xl" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 rounded-full bg-red-900/10 blur-3xl" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 py-12 space-y-10">

        {/* Breadcrumb */}
        <nav aria-label="Navigacija">
          <ol className="flex items-center gap-2 text-sm text-zinc-500">
            <li><Link to="/bs" className="hover:text-zinc-300 transition-colors">FetchTube</Link></li>
            <li aria-hidden="true">›</li>
            <li className="text-zinc-300">YouTube u MP4</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Skinite YouTube Videozapise kao MP4
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Sačuvajte bilo koji javni YouTube videozapis kao MP4 fajl u HD kvalitetu. Odaberite rezoluciju,
            kliknite Skini i dobijte universalno kompatibilan video fajl — bez naloga.
          </p>
          <Link
            to="/bs"
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold px-5 py-3 rounded-xl transition-colors shadow-lg shadow-red-500/15"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Otvorite FetchTube
          </Link>
        </header>

        {/* How-to */}
        <section className="space-y-5">
          <h2 className="text-xl font-semibold text-zinc-100">Kako Skinuti YouTube Video kao MP4</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Kopirajte URL videa", body: 'Otvorite YouTube video i kliknite "Dijeli" → "Kopiraj link". Možete kopirati i URL iz adresne trake ili samo 11-karakterni ID videa.' },
              { n: "2", title: 'Zalijepite URL i odaberite "Video"', body: 'Idite na FetchTube, zalijepite link i odaberite "Video" kao format.' },
              { n: "3", title: "Odaberite rezoluciju", body: "Izaberite 720p, 1080p ili 1440p. 1080p Full HD je najčešći izbor i reproducira se na svakom ekranu." },
              { n: "4", title: "Preuzmite MP4", body: 'Kliknite "Skini". Kad konverzija završi, pojavljuje se link za preuzimanje. Kliknite ga da sačuvate MP4 na uređaju.' },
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
          <h2 className="text-xl font-semibold text-zinc-100">Opcije Rezolucije Videa</h2>
          <div className="space-y-3">
            {[
              { label: "720p HD", badge: "Kompaktno", desc: "Standardni HD — dobar kvalitet na većini ekrana s manjim fajlovima. Praktičan izbor za gledanje na mobilnom ili ograničenom prostoru." },
              { label: "1080p Full HD", badge: "Preporučeno", desc: "Full HD — oštro na laptopima, monitorima i TV-ima. Pravi izbor za većinu muzičkih spotova, tutorijala i općeg sadržaja.", highlight: true },
              { label: "1440p QHD", badge: "Najviši kvalitet", desc: "Quad HD — najviša dostupna rezolucija na FetchTubeu. Najbolje za velike monitore i ekrane visoke rezolucije. Znatno veći fajl." },
            ].map((opt) => (
              <div
                key={opt.label}
                className={`rounded-xl px-4 py-3 border ${(opt as { highlight?: boolean }).highlight ? "border-red-500/20 bg-red-500/5" : "border-zinc-800 bg-zinc-900/50"}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-zinc-200">{opt.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${(opt as { highlight?: boolean }).highlight ? "bg-red-600/20 text-red-400" : "bg-zinc-800 text-zinc-400"}`}>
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
          <h2 className="text-xl font-semibold text-zinc-100">O MP4 Formatu</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP4 (MPEG-4 Part 14) je najrasprostranjeniji format video kontejnera. FetchTube
            isporučuje videozapise kao H.264 (AVC) video u kombinaciji s AAC audiom — standardna kombinacija
            za maksimalnu kompatibilnost s uređajima.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP4 fajlovi se reproduciraju nativno na Windows Media Playeru, QuickTimeu na macOSu i iOSu,
            svim Android medijskim aplikacijama, VLC-u, i direktno u Chromeu, Firefoxu, Safariju i Edgeu
            bez dodatnih kodeka ili dodataka.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Ako trebate samo audio, koristite{" "}
            <Link to="/bs/youtube-u-mp3" className="text-red-400 hover:text-red-300 underline underline-offset-2">
              YouTube u MP3 konverter
            </Link>{" "}
            — fajl će biti znatno manji.
          </p>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-zinc-100">Često Postavljana Pitanja</h2>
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
          <h2 className="text-xl font-semibold text-zinc-100">Ostali FetchTube Alati</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { to: "/bs/youtube-u-mp3", label: "YouTube u MP3", desc: "Preuzmite audio u 128, 192 ili 320 kbps" },
              { to: "/bs/skidanje-youtube-playliste", label: "Skidanje Playliste", desc: "Preuzmite cijelu playlistu kao ZIP arhivu" },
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
        <p>Preuzimajte samo sadržaj za koji imate prava korištenja.</p>
        <nav aria-label="Navigacija u podnožju">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <li><Link to="/bs" className="hover:text-zinc-400 transition-colors">Početna</Link></li>
            <li><Link to="/bs/youtube-u-mp3" className="hover:text-zinc-400 transition-colors">YouTube u MP3</Link></li>
            <li><Link to="/bs/skidanje-youtube-playliste" className="hover:text-zinc-400 transition-colors">Skidanje Playliste</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Politika Privatnosti</Link></li>
            <li><Link to="/youtube-to-mp4" hrefLang="en" className="hover:text-zinc-400 transition-colors">English</Link></li>
          </ul>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
    </div>
  );
}
