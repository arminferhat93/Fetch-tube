import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("youtube-to-mp3",              "routes/youtube-to-mp3.tsx"),
  route("youtube-to-mp4",              "routes/youtube-to-mp4.tsx"),
  route("youtube-playlist-downloader", "routes/youtube-playlist-downloader.tsx"),
  route("privacy-policy",              "routes/privacy-policy.tsx"),
  route("terms-of-service",            "routes/terms-of-service.tsx"),
  route("bs", "routes/bs.tsx", [
    index("routes/bs._index.tsx"),
    route("youtube-u-mp3",               "routes/bs.youtube-u-mp3.tsx"),
    route("youtube-u-mp4",               "routes/bs.youtube-u-mp4.tsx"),
    route("skidanje-youtube-playliste",  "routes/bs.skidanje-youtube-playliste.tsx"),
  ]),
  route("*",                           "routes/$.tsx"),
] satisfies RouteConfig;
