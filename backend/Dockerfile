# ── production dependencies only ─────────────────
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ── runtime ───────────────────────────────────────
FROM node:22-alpine

# ffmpeg: audio/video transcoding
# yt-dlp: YouTube download engine
# bgutil-ytdlp-pot-provider: PO token support for datacenter IPs
# chromium + deps: headless browser for Playwright cookie login
RUN apk add --no-cache \
      ffmpeg python3 py3-pip \
      chromium nss freetype harfbuzz ca-certificates ttf-freefont && \
    python3 -m venv /opt/yt-dlp && \
    /opt/yt-dlp/bin/pip install --no-cache-dir yt-dlp bgutil-ytdlp-pot-provider curl-cffi

ENV CHROMIUM_PATH=/usr/bin/chromium-browser

# Tell yt-dlp to use Node.js for JS challenge solving and fetch the EJS solver
# script from GitHub. yt-dlp 2026.x requires an External JavaScript Solver (EJS)
# to decrypt YouTube stream URLs (signature + n-challenge). Without it downloads
# fail with "The page needs to be reloaded" or missing format URLs.
# The EJS script is cached in ~/.cache/yt-dlp (mounted as a Docker volume).
RUN mkdir -p /root/.config/yt-dlp && \
    printf -- '--js-runtimes node\n--remote-components ejs:github\n' > /root/.config/yt-dlp/config

ENV PATH="/opt/yt-dlp/bin:$PATH"

WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 4000
CMD ["npm", "run", "start:docker"]
