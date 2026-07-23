// Our satin gallery: public-domain botanical illustrations, satinized by our own
// generator. See public/botanicals/CREDITS.md for sources.
export interface Botanical {
  id: string;
  name: string;
  src: string;
  angleDeg: number;
  pitch: number;
}

export const BOTANICALS: Botanical[] = [
  { id: "lotus", name: "Lotus", src: "/botanicals/lotus.jpg", angleDeg: 62, pitch: 1.9 },
  { id: "calendula", name: "Marigold", src: "/botanicals/calendula.jpg", angleDeg: 72, pitch: 2.0 },
  { id: "poppy", name: "Poppy", src: "/botanicals/poppy.jpg", angleDeg: 50, pitch: 2.0 },
  { id: "crocus", name: "Saffron", src: "/botanicals/crocus.jpg", angleDeg: 66, pitch: 2.0 },
  { id: "digitalis", name: "Foxglove", src: "/botanicals/digitalis.jpg", angleDeg: 78, pitch: 2.0 },
  { id: "pomegranate", name: "Pomegranate", src: "/botanicals/pomegranate.jpg", angleDeg: 56, pitch: 2.0 },
];
