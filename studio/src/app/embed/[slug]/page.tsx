"use client";

import { use, useEffect, useState } from "react";
import { StitchSurface } from "@/components/stitch/stitch-surface";
import { textToStitchConfig, type ImageStitchConfig } from "@/lib/stitch";

// Bare, chrome-less interactive stitch design for embedding via <iframe>.
export default function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const text = decodeURIComponent(slug);
  const [config, setConfig] = useState<ImageStitchConfig | null>(null);

  useEffect(() => {
    setConfig(textToStitchConfig(text, { seed: 7 }));
  }, [text]);

  return (
    <div className="flex h-svh w-svw items-center justify-center bg-[#efeae3] p-4">
      {config && (
        <StitchSurface
          image={config}
          interactive
          physics="cloth"
          background="#efeae3"
          fit="contain"
          className="max-h-full"
        />
      )}
    </div>
  );
}
