import { Link } from "react-router";

const BASE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "https://fetch-tube.com";

export function meta() {
  return [
    { title: "Privacy Policy | FetchTube" },
    { name: "description", content: "Learn how FetchTube handles your data. We collect minimal information necessary to operate the service and do not sell personal data." },
    { property: "og:title",       content: "Privacy Policy | FetchTube" },
    { property: "og:description", content: "FetchTube privacy policy — how we handle data, analytics, and temporary files." },
    { property: "og:site_name",   content: "FetchTube" },
    { name: "robots",             content: "index, follow" },
  ];
}

export function links() {
  return [{ rel: "canonical", href: `${BASE}/privacy-policy` }];
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="relative max-w-2xl mx-auto px-4 py-12 space-y-8">

        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-zinc-500">
            <li><Link to="/" className="hover:text-zinc-300 transition-colors">FetchTube</Link></li>
            <li aria-hidden="true">›</li>
            <li className="text-zinc-300">Privacy Policy</li>
          </ol>
        </nav>

        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-zinc-50">Privacy Policy</h1>
          <p className="text-sm text-zinc-500">Last updated: December 10, 2026</p>
        </header>

        <div className="space-y-8 text-sm text-zinc-400 leading-relaxed">

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">1. Overview</h2>
            <p>
              FetchTube (<strong className="text-zinc-300">fetch-tube.com</strong>) is a free
              web-based tool that converts publicly accessible YouTube videos to MP3 or MP4 files.
              This policy explains what data we collect, how we use it, and how long we keep it.
            </p>
            <p>
              FetchTube does not require registration or an account. We do not sell or share your
              personal data with third parties for advertising purposes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">2. Data We Collect</h2>
            <h3 className="font-semibold text-zinc-200">Server logs</h3>
            <p>
              Our server automatically records standard HTTP access logs, which include your IP
              address, the requested URL, the HTTP method, response status code, and a timestamp.
              These logs are used to monitor uptime, diagnose errors, and prevent abuse. They are
              retained for a short period and not linked to your identity.
            </p>
            <h3 className="font-semibold text-zinc-200 mt-3">Submitted URLs</h3>
            <p>
              When you submit a YouTube URL or ID for conversion, that URL is processed on our
              server to perform the download. We do not store submitted URLs after the job
              completes.
            </p>
            <h3 className="font-semibold text-zinc-200 mt-3">Temporary files</h3>
            <p>
              Converted files (MP3, MP4, or ZIP) are stored temporarily on our server for
              delivery. They are automatically deleted shortly after the download link is served.
              We do not retain copies of converted media.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">3. Analytics</h2>
            <p>
              FetchTube uses Google Analytics 4 (GA4) to understand how visitors use the site.
              GA4 collects anonymised usage data such as page views, session duration, and
              approximate geographic location derived from IP address. This data is processed by
              Google in accordance with{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-2"
              >
                Google's Privacy Policy
              </a>
              .
            </p>
            <p>
              You can opt out of GA4 tracking by using a browser extension such as the{" "}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 underline underline-offset-2"
              >
                Google Analytics Opt-out Add-on
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">4. Cookies</h2>
            <p>
              FetchTube itself does not set tracking cookies. Google Analytics may set cookies
              in your browser to distinguish visitors and sessions. These cookies do not contain
              personally identifiable information and are managed by Google.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">5. Third-Party Services</h2>
            <p>FetchTube uses the following third-party services:</p>
            <ul className="space-y-1 ml-4 list-disc">
              <li><strong className="text-zinc-300">Google Analytics</strong> — usage analytics</li>
              <li><strong className="text-zinc-300">Google Fonts (Inter)</strong> — typography, loaded from fonts.googleapis.com</li>
            </ul>
            <p>
              These services have their own privacy policies and may collect data as described
              therein.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">6. Content and Copyright</h2>
            <p>
              FetchTube only processes publicly accessible content from YouTube. Users are solely
              responsible for ensuring they have the right to download any content they convert.
              FetchTube does not circumvent digital rights management (DRM) and does not support
              downloading paid, subscription-only, or DRM-protected media.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">7. Children's Privacy</h2>
            <p>
              FetchTube is not directed at children under the age of 13. We do not knowingly
              collect personal data from children. If you believe a child has submitted personal
              data to this site, please contact us so we can investigate and remove it.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">8. Changes to This Policy</h2>
            <p>
              We may update this policy from time to time. The "Last updated" date at the top of
              this page reflects the most recent revision. Continued use of FetchTube after
              changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">9. Contact</h2>
            <p>
              If you have questions or concerns about this policy, you can reach us at{" "}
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
          </ul>
        </nav>
      </footer>
    </div>
  );
}
