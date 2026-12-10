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
# yt-dlp-oauth2: persistent OAuth2 authentication (optional — avoids daily cookie exports)
RUN apk add --no-cache ffmpeg python3 py3-pip && \
    python3 -m venv /opt/yt-dlp && \
    /opt/yt-dlp/bin/pip install --no-cache-dir yt-dlp bgutil-ytdlp-pot-provider yt-dlp-youtube-oauth2

# Tell yt-dlp to use Node.js for JS challenge solving.
# Node 22 is available in this image; without this yt-dlp defaults to Deno (not installed).
RUN mkdir -p /root/.config/yt-dlp && \
    printf -- '--js-runtimes node\n' > /root/.config/yt-dlp/config

ENV PATH="/opt/yt-dlp/bin:$PATH"

WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 4000
CMD ["npm", "run", "start:docker"]
