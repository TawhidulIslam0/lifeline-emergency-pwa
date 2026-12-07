import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LifeLine Emergency Info",
    short_name: "LifeLine",
    description: "Critical emergency information that works offline.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#0f766e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
