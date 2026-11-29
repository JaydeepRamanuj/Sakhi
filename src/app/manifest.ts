import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Sakhi",
    short_name: "Sakhi",
    description: "A gentle, private cycle companion.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff8f3",
    theme_color: "#fff8f3",
    categories: ["health", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Check in", short_name: "Check in", url: "/check-in", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Comfort", short_name: "Comfort", url: "/comfort", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
