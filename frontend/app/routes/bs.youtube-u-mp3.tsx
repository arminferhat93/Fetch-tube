import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "YouTube u MP3 Konverter — Besplatno Skidanje Muzike | FetchTube" },
    {
      name: "description",
      content:
        "Skinite audio sa bilo kojeg javnog YouTube videa kao MP3 fajl u 128, 192 ili 320 kbps. Bez registracije. Zalijepite link, odaberite kvalitet i preuzmite muziku za nekoliko sekundi.",
    },
    { property: "og:type",        content: "website" },
    { property: "og:url",         content: `${BASE}/bs/youtube-u-mp3` },
    { property: "og:title",       content: "YouTube u MP3 Konverter — Besplatno | FetchTube" },
    { property: "og:description", content: "Preuzmite audio sa YouTube videa kao MP3 fajl. Odaberite 128, 192 ili 320 kbps. Besplatno, bez registracije." },
    { property: "og:site_name",   content: "FetchTube" },
    { name: "twitter:card",       content: "summary" },
    { name: "twitter:title",      content: "YouTube u MP3 Konverter — Besplatno | FetchTube" },
    { name: "twitter:description", content: "Skinite YouTube audio kao MP3 u željenom bitrate-u. Besplatno i bez naloga." },
    { name: "robots",             content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/youtube-u-mp3` },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-to-mp3` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/bs/youtube-u-mp3` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "FetchTube Bosanski", item: `${BASE}/bs` },
    { "@type": "ListItem", position: 3, name: "YouTube u MP3", item: `${BASE}/bs/youtube-u-mp3` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Radi li FetchTube na mobilnom telefonu?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Da. FetchTube radi u svakom modernom pregledaču — uključujući Safari na iPhoneu i Chrome na Androidu. Nije potrebna instalacija aplikacije.",
      },
    },
    {
      "@type": "Question",
      name: "Koji bitrate da odaberem?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "192 kbps je dobar izbor za većinu muzike. 320 kbps nudi najviši kvalitet i preporučuje se ako planirate čuvati fajl dugoročno. 128 kbps daje manje fajlove i prihvatljiv je za govor i podcaste. Napominjemo da finalni kvalitet ne može premašiti bitrate originalnog YouTube uploada.",
      },
    },
    {
      "@type": "Question",
      name: "Mogu li skinuti YouTube video koji ima dobno ograničenje?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ne. FetchTube podržava samo javno dostupne videozapise. Videozapisi s dobnim ograničenjem, privatni videozapisi i videozapisi samo za pretplatnike ne mogu se preuzeti.",
      },
    },
    {
      "@type": "Question",
      name: "Koliko dugo traje konverzija?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Većina videozapisa završi za nekoliko sekundi. Duži videozapisi mogu trajati do 30 sekundi. Konverzija se odvija na našem serveru i počinje odmah nakon što kliknete Skini.",
      },
    },
    {
      "@type": "Question",
      name: "Je li link za preuzimanje trajan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ne. Linkovi za preuzimanje su privremeni. Fajlovi se kratko čuvaju na našem serveru i zatim brišu. Sačuvajte fajl čim bude spreman.",
      },
    },
  ],
};

export default function BsYouTubeUMp3() {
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
            <li className="text-zinc-300">YouTube u MP3</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Skinite YouTube Videozapis kao MP3
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Sačuvajte audio sa bilo kojeg javnog YouTube videa kao MP3 fajl. Bez naloga, bez softvera,
            bez pretplate — zalijepite link, odaberite kvalitet i preuzmite.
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
          <h2 className="text-xl font-semibold text-zinc-100">Kako Skinuti YouTube Audio kao MP3</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Kopirajte YouTube link", body: "Otvorite video na YouTubeu. Kliknite dugme Dijeli ispod playera i kopirajte kratki youtu.be/… link. Puna youtube.com/watch?v=… adresa također radi, kao i 11-karakterni ID videa." },
              { n: "2", title: "Zalijepite link u FetchTube", body: 'Idite na FetchTube i zalijepite link u polje za unos. Odaberite format "Audio".' },
              { n: "3", title: "Odaberite bitrate", body: "Izaberite 128, 192 ili 320 kbps ovisno o kvalitetu koji trebate. 192 kbps je razuman izbor za većinu muzike." },
              { n: "4", title: "Preuzmite MP3", body: 'Kliknite dugme "Skini". Konverzija obično završi za nekoliko sekundi. Kad bude spreman, pojavljuje se link za preuzimanje — kliknite ga da sačuvate MP3 na uređaju.' },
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
          <h2 className="text-xl font-semibold text-zinc-100">Odabir Kvaliteta MP3 Zvuka</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            MP3 bitrate kontroliše količinu audio podataka po sekundi. Viši bitrate = više detalja i veći fajl.
            Niži bitrate = manji fajl s određenim gubitkom kvaliteta.
          </p>
          <div className="space-y-3">
            {[
              { label: "128 kbps", badge: "Kompaktno", desc: "Manji fajlovi. Prihvatljivo za govor, podcaste i povremeno slušanje. Čujni artefakti kompresije na složenoj muzici." },
              { label: "192 kbps", badge: "Preporučeno", desc: "Dobar balans kvaliteta i veličine fajla. Pogodno za većinu muzike na svakodnevnim zvučnicima i slušalicama.", highlight: true },
              { label: "320 kbps", badge: "Najviši kvalitet", desc: "Maksimalni MP3 kvalitet. Preporučuje se za muziku koju planirate dugoročno čuvati ili slušati na kvalitetnoj opremi." },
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
          <p className="text-xs text-zinc-500 leading-relaxed">
            Napomena: Odabir višeg bitrate-a ne može poboljšati loš original. Izlazni kvalitet ograničen je izvornim videom na YouTubeu.
          </p>
        </section>

        {/* Supported URL formats */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Podržani Formati YouTube Linkova</h2>
          <p className="text-sm text-zinc-400">FetchTube prihvata sljedeće formate:</p>
          <ul className="space-y-2">
            {[
              { example: "https://youtube.com/watch?v=dQw4w9WgXcQ", label: "Puni URL videa" },
              { example: "https://youtu.be/dQw4w9WgXcQ", label: "Kratki link za dijeljenje" },
              { example: "https://youtube.com/shorts/dQw4w9WgXcQ", label: "YouTube Shorts URL" },
              { example: "dQw4w9WgXcQ", label: "ID videa (11 znakova)" },
              { example: "Više ID-ova odvojenih zarezima ili novim redom", label: "Grupno preuzimanje" },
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
            Za preuzimanje cijele playliste,{" "}
            <Link to="/bs/skidanje-youtube-playliste" className="text-red-400 hover:text-red-300 underline underline-offset-2">
              koristite alat za playliste
            </Link>
            .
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

        {/* Related links */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Ostali FetchTube Alati</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { to: "/bs/youtube-u-mp4", label: "YouTube u MP4", desc: "Preuzmite videozapis u 720p, 1080p ili 1440p" },
              { to: "/bs/skidanje-youtube-playliste", label: "Skidanje Playliste", desc: "Sačuvajte cijelu playlistu kao ZIP arhivu" },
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
            <li><Link to="/bs/youtube-u-mp4" className="hover:text-zinc-400 transition-colors">YouTube u MP4</Link></li>
            <li><Link to="/bs/skidanje-youtube-playliste" className="hover:text-zinc-400 transition-colors">Skidanje Playliste</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Politika Privatnosti</Link></li>
            <li><Link to="/youtube-to-mp3" hrefLang="en" className="hover:text-zinc-400 transition-colors">English</Link></li>
          </ul>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
    </div>
  );
}
