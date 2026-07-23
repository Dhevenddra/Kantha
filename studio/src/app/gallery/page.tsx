"use client";

import { useState } from "react";
import { SatinBotanical } from "@/components/stitch/satin-botanical";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BOTANICALS } from "@/lib/botanicals";

// Bento spans (Japanese lunchbox layout): a hero tile + varied smaller tiles.
const BENTO = [
  "sm:col-span-2 sm:row-span-2",
  "sm:col-span-2",
  "",
  "",
  "sm:row-span-2",
  "sm:col-span-2",
];

export default function GalleryPage() {
  const [nonce, setNonce] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight">Gallery</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Public-domain botanical illustrations, re-stitched as satin thread
              works by our own generator. Hover to ruffle the threads.
            </p>
          </div>
          <Button variant="outline" onClick={() => setNonce((n) => n + 1)}>
            Re-stitch all
          </Button>
        </header>

        <div
          className="grid grid-cols-2 gap-4 sm:grid-cols-4"
          style={{ gridAutoFlow: "dense", gridAutoRows: "minmax(180px, auto)" }}
        >
          {BOTANICALS.map((b, i) => (
            <Card
              key={b.id}
              className={cn(
                "group relative gap-0 overflow-hidden p-0",
                BENTO[i % BENTO.length],
              )}
            >
              <div className="flex h-full items-center justify-center bg-[#faf8f5] p-4">
                <SatinBotanical
                  key={nonce}
                  src={b.src}
                  name={b.name}
                  angleDeg={b.angleDeg}
                  pitch={b.pitch}
                  onReady={(t) => setCounts((c) => ({ ...c, [b.id]: t }))}
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/50 to-transparent px-3 pb-2 pt-8 text-sm text-white">
                <span className="truncate font-medium">{b.name}</span>
                {counts[b.id] ? (
                  <span className="text-white/70">
                    {counts[b.id].toLocaleString()} threads
                  </span>
                ) : null}
              </div>
            </Card>
          ))}
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Source plates are public domain (Köhler's Medizinal-Pflanzen, 1887;
          Blanco's Flora de Filipinas). See the repo for full credits.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
