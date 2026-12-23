import type { MetadataRoute } from "next";

/** Lets phones "Add to Home Screen" and open ParkEZ full-screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ParkEZ – Neighbourhood parking",
    short_name: "ParkEZ",
    description: "Find and book parking near you, or earn from your empty space.",
    start_url: "/search",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8fafc",
    theme_color: "#1a62e0",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
