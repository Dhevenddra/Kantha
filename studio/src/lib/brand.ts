// Central brand definition. Change the name here and it threads everywhere.
export const BRAND = {
  name: "Kantha",
  // कांथा — a Bengali running-stitch embroidery craft.
  tagline: "An open thread-simulation engine.",
  description:
    "Turn any image into living embroidery. Every artwork is thousands of individual thread legs that stitch on, sway like cloth, and react to your touch.",
  accent: "#E82D82", // lotus pink
} as const;

export const NAV = [
  { title: "Gallery", href: "/gallery", description: "Browse the stitched library." },
  { title: "Playground", href: "/playground", description: "Turn an image into embroidery." },
  { title: "Canvas", href: "/canvas", description: "Full artworks as woven tapestries." },
  { title: "Play", href: "/game", description: "Stitch Match, a 3×3 match-3." },
];
