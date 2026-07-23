"use client";

import { useEffect, useState } from "react";
import { Copy, Shuffle } from "lucide-react";
import { toast } from "sonner";
import { StitchSurface } from "@/components/stitch/stitch-surface";
import { Button } from "@/components/ui/button";
import { textToStitchConfig, type ImageStitchConfig } from "@/lib/stitch";

export interface StitchWordmarkProps {
  text: string;
  interactive?: boolean;
  showControls?: boolean;
  className?: string;
  scale?: number;
}

/**
 * An interactive stitched wordmark. "Shuffle" re-seeds the confetti; "Copy
 * embed" copies an <iframe> snippet pointing at /embed/[text] so anyone can
 * drop the living design onto their own site.
 */
export function StitchWordmark({
  text,
  interactive = true,
  showControls = false,
  className,
  scale,
}: StitchWordmarkProps) {
  const [seed, setSeed] = useState(7);
  const [config, setConfig] = useState<ImageStitchConfig | null>(null);

  useEffect(() => {
    setConfig(textToStitchConfig(text, { seed, scale }));
  }, [text, seed, scale]);

  const copyEmbed = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const src = `${origin}/embed/${encodeURIComponent(text)}`;
    const snippet = `<iframe src="${src}" width="640" height="240" style="border:0" loading="lazy" title="${text}"></iframe>`;
    try {
      await navigator.clipboard.writeText(snippet);
      toast.success("Embed code copied", { description: "Paste the <iframe> anywhere." });
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  return (
    <div className={className}>
      {showControls && (
        <div className="mb-2 flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={copyEmbed}>
            <Copy className="size-4" /> Copy embed
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
            <Shuffle className="size-4" /> Shuffle
          </Button>
        </div>
      )}
      <div className="flex items-center justify-center">
        {config && (
          <StitchSurface
            key={seed}
            image={config}
            interactive={interactive}
            physics="cloth"
            background={null}
            fit="contain"
            className="max-h-[46vh]"
          />
        )}
      </div>
    </div>
  );
}
