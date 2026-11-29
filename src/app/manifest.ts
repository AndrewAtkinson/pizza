import type { MetadataRoute } from "next";

/** Lets the calculator be installed to a phone's home screen and open full screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Proofed: pizza dough calculator",
    short_name: "Proofed",
    description: "Pizza dough calculator with Neapolitan, New York, Detroit, Roman and more, plus a bake-day timeline",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#121110",
    theme_color: "#121110",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
