import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "Terms of Service | FetchTube" },
    { name: "description", content: "FetchTube terms of service — permitted use, copyright obligations, and disclaimers for the free YouTube downloader." },
    { property: "og:title",       content: "Terms of Service | FetchTube" },
    { property: "og:description", content: "Terms and conditions for using FetchTube, the free YouTube to MP3 and MP4 converter." },
    { property: "og:site_name",   content: "FetchTube" },
    { name: "robots",             content: "index, follow" },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/terms-of-service` }];
}

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="relative max-w-2xl mx-auto px-4 py-12 space-y-8">

        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-zinc-500">
            <li><Link to="/" className="hover:text-zinc-300 transition-colors">FetchTube</Link></li>
            <li aria-hidden="true">›</li>
            <li className="text-zinc-300">Terms of Service</li>
          </ol>
        </nav>

        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-zinc-50">Terms of Service</h1>
          <p className="text-sm text-zinc-500">Last updated: December 10, 2026</p>
        </header>

        <div className="space-y-8 text-sm text-zinc-400 leading-relaxed">

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">1. Acceptance of Terms</h2>
            <p>
              By accessing or using FetchTube (<strong className="text-zinc-300">fetch-tube.com</strong>),
              you agree to be bound by these Terms of Service. If you do not agree with any part of these
              terms, you must not use the service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">2. Description of Service</h2>
            <p>
              FetchTube is a free web-based tool that converts publicly accessible YouTube videos to MP3
              or MP4 files. The service is provided "as is" without any warranties of availability,
              uptime, or fitness for a particular purpose.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">3. Permitted Use</h2>
            <p>You may use FetchTube only for lawful purposes and in accordance with these Terms. Permitted uses include:</p>
            <ul className="space-y-1 ml-4 list-disc">
              <li>Downloading content you have created or own the rights to.</li>
              <li>Downloading content that is licensed under Creative Commons or other open licences that permit download and redistribution.</li>
              <li>Personal, non-commercial archiving of content you are legally entitled to retain.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">4. Prohibited Use</h2>
            <p>You must not use FetchTube to:</p>
            <ul className="space-y-1 ml-4 list-disc">
              <li>Download, reproduce, or distribute copyrighted content without the rights holder's permission.</li>
              <li>Circumvent or attempt to circumvent any digital rights management (DRM) system.</li>
              <li>Download content in violation of YouTube's Terms of Service.</li>
              <li>Conduct automated bulk downloads using bots, scrapers, or scripts.</li>
              <li>Use the service for any commercial purpose without prior written consent.</li>
              <li>Interfere with or disrupt the service's infrastructure.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">5. Copyright and Intellectual Property</h2>
            <p>
              FetchTube does not host, store, or distribute copyrighted media on behalf of users. Files
              are temporarily cached on our servers solely for the purpose of delivery and are automatically
              deleted after a short period.
            </p>
            <p>
              You are solely responsible for ensuring that any content you download complies with
              applicable copyright laws and the terms of the original platform. FetchTube assumes no
              liability for copyright infringement committed by its users.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">6. Third-Party Services</h2>
            <p>
              FetchTube uses yt-dlp to process YouTube URLs. Your use of FetchTube is also subject to
              YouTube's{" "}
              <a
                href="https://www.youtube.com/t/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-2"
              >
                Terms of Service
              </a>
              . FetchTube is not affiliated with or endorsed by YouTube or Google.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">7. Disclaimer of Warranties</h2>
            <p>
              FetchTube is provided on an "as is" and "as available" basis without warranties of any
              kind, either express or implied, including but not limited to implied warranties of
              merchantability, fitness for a particular purpose, or non-infringement. We do not warrant
              that the service will be uninterrupted, error-free, or free of harmful components.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">8. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, FetchTube and its operators shall not
              be liable for any indirect, incidental, special, consequential, or punitive damages, or
              any loss of profits or revenues, arising out of or in connection with your use of the
              service, even if we have been advised of the possibility of such damages.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">9. Changes to These Terms</h2>
            <p>
              We may revise these Terms of Service at any time. The "Last updated" date at the top of
              this page reflects the most recent revision. Continued use of FetchTube after any changes
              constitutes your acceptance of the revised Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">10. Contact</h2>
            <p>
              If you have questions about these Terms, you can reach us at{" "}
              <a
                href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL ?? "support@fetch-tube.com"}`}
                className="text-red-400 hover:text-red-300 underline underline-offset-2"
              >
                {import.meta.env.VITE_SUPPORT_EMAIL ?? "support@fetch-tube.com"}
              </a>
              .
            </p>
          </section>

        </div>
      </div>

      <footer className="relative text-center py-8 text-xs text-zinc-600 border-t border-zinc-900 space-y-2">
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <li><Link to="/" className="hover:text-zinc-400 transition-colors">Home</Link></li>
            <li><Link to="/youtube-to-mp3" className="hover:text-zinc-400 transition-colors">YouTube to MP3</Link></li>
            <li><Link to="/youtube-to-mp4" className="hover:text-zinc-400 transition-colors">YouTube to MP4</Link></li>
            <li><Link to="/youtube-playlist-downloader" className="hover:text-zinc-400 transition-colors">Playlist Downloader</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-zinc-400 transition-colors">Privacy Policy</Link></li>
          </ul>
        </nav>
      </footer>
    </div>
  );
}
