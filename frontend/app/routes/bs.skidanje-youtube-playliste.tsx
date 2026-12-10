import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "Skidanje YouTube Playliste — Besplatni ZIP Download | FetchTube" },
    {
      name: "description",
      content:
        "Preuzmite cijelu javnu YouTube playlistu kao MP3 ili MP4 fajlove pakovane u ZIP arhivu. Zalijepite URL playliste, odaberite format i dobijte sve pjesme odjednom.",
    },
    { property: "og:type",         content: "website" },
    { property: "og:url",          content: `${BASE}/bs/skidanje-youtube-playliste` },
    { property: "og:title",        content: "Skidanje YouTube Playliste — Besplatno | FetchTube" },
    { property: "og:description",  content: "Preuzmite cijele YouTube playliste kao MP3 ili MP4. Svi fajlovi pakovani u jednom ZIP-u." },
    { property: "og:site_name",    content: "FetchTube" },
    { name: "twitter:card",        content: "summary" },
    { name: "twitter:title",       content: "Skidanje YouTube Playliste — Besplatno | FetchTube" },
    { name: "twitter:description", content: "Preuzmite cijele YouTube playliste kao MP3 ili MP4, isporučene kao ZIP arhiva. Besplatno." },
    { name: "robots",              content: "index, follow" },
    { tagName: "link", rel: "alternate", hrefLang: "bs-BA", href: `${BASE}/bs/skidanje-youtube-playliste` },
    { tagName: "link", rel: "alternate", hrefLang: "en",    href: `${BASE}/youtube-playlist-downloader` },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/bs/skidanje-youtube-playliste` }];
}

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "FetchTube", item: BASE || "https://fetch-tube.com" },
    { "@type": "ListItem", position: 2, name: "FetchTube Bosanski", item: `${BASE}/bs` },
    { "@type": "ListItem", position: 3, name: "Skidanje YouTube Playliste", item: `${BASE}/bs/skidanje-youtube-playliste` },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Koji tip URL-a playliste FetchTube prihvata?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube prihvata javne YouTube playliste s ID-ovima koji počinju s PL, FL, UU ili LL. Zalijepite puni URL playliste (youtube.com/playlist?list=PL…) ili direktno ID playliste. Auto-generisani YouTube Mixevi (ID-ovi koji počinju s RD, OL ili TL) nisu podržani.",
      },
    },
    {
      "@type": "Question",
      name: "Da li playlista mora biti javna?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Da. FetchTube može preuzimati samo playliste postavljene na Javno na YouTubeu. Privatne i Nelistane playliste nisu dostupne. Ako je vaša playlista privatna, idite na Postavke playliste na YouTubeu i promijenite vidljivost na Javno prije lijepljenja URL-a.",
      },
    },
    {
      "@type": "Question",
      name: "Kako se isporučuju fajlovi playliste?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sve pjesme se preuzimaju i konvertiraju pojedinačno na našem serveru, zatim pakovane u jednu ZIP arhivu. Kad je ZIP spreman, pojavljuje se link za preuzimanje. Raspakujte ZIP na uređaju da pristupite pojedinačnim fajlovima.",
      },
    },
    {
      "@type": "Question",
      name: "Šta se dešava ako neke pjesme iz playliste ne mogu biti preuzete?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube preskače nedostupne, privatne ili uklonjene pjesme i nastavlja s ostatkom. ZIP će sadržavati uspješno preuzete fajlove. Stranica statusa pokazuje koliko je pjesama završilo i koliko nije uspjelo.",
      },
    },
    {
      "@type": "Question",
      name: "Koliko dugo traje preuzimanje cijele playliste?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FetchTube preuzima više pjesama paralelno. Playlista s 10 pjesama obično završi za 15–60 sekundi ovisno o dužini pojedinih pjesama i opterećenju servera. Vrlo velike playliste (50+ pjesama) mogu trajati nekoliko minuta.",
      },
    },
  ],
};

export default function BsSkidanjeYoutubePlayliste() {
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
            <li className="text-zinc-300">Skidanje Playliste</li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-50 leading-tight">
            Preuzmite YouTube Playliste
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Preuzmite cijele javne YouTube playliste kao MP3 audio ili MP4 video. Sve pjesme se
            konvertiraju paralelno i pakovane u jednu ZIP arhivu, spremu za raspakivanje na bilo kom uređaju.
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
          <h2 className="text-xl font-semibold text-zinc-100">Kako Preuzeti YouTube Playlistu</h2>
          <ol className="space-y-4">
            {[
              { n: "1", title: "Otvorite playlistu na YouTubeu", body: "Idite na stranicu playliste na YouTubeu. Provjerite je li postavljena na Javno — Privatne i Nelistane playliste ne mogu se preuzeti." },
              { n: "2", title: "Kopirajte URL playliste", body: 'Kopirajte puni URL iz adresne trake pregledača. Treba izgledati ovako: youtube.com/playlist?list=PL… Možete kopirati i sam ID playliste (PL… dio nakon "list=").' },
              { n: "3", title: "Zalijepite u FetchTube i odaberite format", body: 'Idite na FetchTube, zalijepite URL playliste i odaberite "Audio" za MP3 ili "Video" za MP4. Odaberite željeni kvalitet.' },
              { n: "4", title: "Pričekajte da ZIP bude spreman", body: "FetchTube preuzima sve pjesme paralelno na serveru. Napredak se prikazuje dok traje konverzija. Kad završi, pojavljuje se dugme za preuzimanje ZIP fajla." },
              { n: "5", title: "Preuzmite i raspakujte ZIP", body: "Kliknite dugme za preuzimanje da sačuvate ZIP fajl. Koristite ugrađeni alat za raspakivanje vašeg operativnog sistema ili aplikaciju kao što je 7-Zip." },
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
          <h2 className="text-xl font-semibold text-zinc-100">Zahtjevi za Playlistu</h2>
          <div className="bg-zinc-900/60 border border-zinc-800/70 rounded-xl px-4 py-4 space-y-3">
            <p className="text-sm text-zinc-300 font-medium">Podržane playliste moraju:</p>
            <ul className="space-y-2">
              {[
                "Biti postavljene na Javno na YouTubeu (ne Privatno ili Nelistano)",
                "Imati ID playliste koji počinje s PL, FL, UU ili LL",
                "Sadržavati barem jedan dostupni videozapis",
              ].map((req) => (
                <li key={req} className="flex gap-2 items-start text-sm text-zinc-400">
                  <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                  {req}
                </li>
              ))}
            </ul>
            <p className="text-sm text-zinc-300 font-medium mt-2">Nije podržano:</p>
            <ul className="space-y-2">
              {[
                "YouTube Mixevi i Radio playliste (ID-ovi koji počinju s RD, OL ili TL)",
                "Privatne ili Nelistane playliste",
                "Playliste bez dostupnih videozapisa",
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
          <h2 className="text-xl font-semibold text-zinc-100">O ZIP Preuzimanju</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Pri preuzimanju playliste, FetchTube konvertira svaku pjesmu pojedinačno na serveru
            i pakuje ih u ZIP arhivu. Fajlovi unutar ZIP-a su nazvani prema originalnim naslovima videa,
            s uklonjenim posebnim znakovima radi kompatibilnosti.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Ako su neke pjesme nedostupne, uklonjene ili privatne, FetchTube ih preskače i uključuje
            samo uspješno preuzete fajlove. Vidjet ćete broj završenih i neuspjelih pjesama kad posao završi.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Linkovi za preuzimanje su privremeni — fajlovi se kratko čuvaju na našem serveru i
            zatim brišu. Preuzmite i sačuvajte ZIP čim bude spreman.
          </p>
        </section>

        {/* Finding playlist URL */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-zinc-100">Kako Pronaći URL Vaše YouTube Playliste</h2>
          <ol className="space-y-3">
            {[
              'Prijavite se na YouTube i kliknite na svoju profilnu sliku → "Vaš kanal" → "Playliste".',
              "Otvorite playlistu koju želite preuzeti.",
              "Kopirajte URL iz adresne trake pregledača. Izgledat će ovako: youtube.com/playlist?list=PLxxxxxxxxxxxxxxxx",
              'Ako je playlista postavljena na Privatno, idite na "Postavke playliste" i promijenite vidljivost na Javno.',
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
              { to: "/bs/youtube-u-mp3", label: "YouTube u MP3", desc: "Preuzmite pojedinačne videozapise kao MP3 audio" },
              { to: "/bs/youtube-u-mp4", label: "YouTube u MP4", desc: "Preuzmite pojedinačne videozapise u HD kvalitetu" },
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
            <li><Link to="/bs/youtube-u-mp4" className="hover:text-zinc-400 transition-colors">YouTube u MP4</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Politika Privatnosti</Link></li>
            <li><Link to="/youtube-playlist-downloader" hrefLang="en" className="hover:text-zinc-400 transition-colors">English</Link></li>
          </ul>
        </nav>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
    </div>
  );
}
