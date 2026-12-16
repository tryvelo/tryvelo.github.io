import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Velo",
    short_name: "Velo",
    start_url: "/board",
    display: "standalone",
    background_color: "#f4f5f9",
    theme_color: "#4f56d9",
    icons: [192, 512].map((s) => ({
      src: `/icon-${s}.png`,
      sizes: `${s}x${s}`,
      type: "image/png",
    })),
  };
}