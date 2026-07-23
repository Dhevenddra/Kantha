"use client";

import Link from "next/link";
import { Images, Sparkles, Frame, Gamepad2, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { StitchWordmark } from "@/components/site/stitch-wordmark";
import { buttonVariants } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

const FEATURES = [
  {
    href: "/gallery",
    icon: Images,
    title: "Gallery",
    body: "Public-domain botanicals — lotus, marigold, poppy — re-stitched as satin thread works.",
  },
  {
    href: "/playground",
    icon: Sparkles,
    title: "Playground",
    body: "Drop in any image and watch it become embroidery. Tune the thread, color, and motion.",
  },
  {
    href: "/canvas",
    icon: Frame,
    title: "Canvas",
    body: "Render full artworks as dense satin tapestries — tens of thousands of thread legs.",
  },
  {
    href: "/game",
    icon: Gamepad2,
    title: "Play",
    body: "Stitch Match — a 3×3 match-3 where every gem is a real embroidery slice.",
  },
];

const FAQ = [
  {
    q: `What is ${BRAND.name}?`,
    a: "An open thread-simulation engine. It turns images into embroidery: every artwork is thousands of individual thread legs that stitch on one at a time, sway like cloth, and react to your pointer.",
  },
  {
    q: "How does it work?",
    a: "An image is sampled into a grid of cells. Each cell is filled with a stitch glyph (cross, satin, weave…) made of straight thread legs. Those legs are drawn as tapered, sheened ribbons in WebGL, animated on, and gently perturbed by a cloth-physics simulation.",
  },
  {
    q: "Can I use my own images?",
    a: "Yes. Open the Playground, upload a photo or drop an SVG, and Auto-tune will digitize it into thread. You control resolution, thread material, color palette, background removal, and the stitch-on motion.",
  },
  {
    q: "Can I embed a design on my own site?",
    a: "Every stitched design is a self-contained interactive canvas. Hit Copy embed and paste the <iframe> anywhere — it stays live and touch-reactive on your page.",
  },
  {
    q: "Is it free and open source?",
    a: `${BRAND.name} is an open, independent reimplementation — a homage inspired by Sarvam Epoch's stitched design language, which I studied from its public web page. It ships none of their code or assets, and it's MIT-licensed. Use it, fork it, build on it.`,
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-[#faf8f5] to-[#efeae3]">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-16 pt-16 text-center sm:pt-24">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full" style={{ background: BRAND.accent }} />
            Open thread-simulation engine
          </span>
          <div className="w-full max-w-3xl">
            <StitchWordmark text={BRAND.name} interactive scale={3} />
          </div>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            {BRAND.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/playground" className={cn(buttonVariants({ size: "lg" }))}>
              Open the Playground <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/gallery"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Explore the gallery
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Tip: hover the letters above to ruffle the threads.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <h2 className="font-display text-3xl font-semibold tracking-tight">
          One engine, many ways to play
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="group flex flex-col rounded-xl border bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-muted/40"
            >
              <f.icon className="size-6" style={{ color: BRAND.accent }} />
              <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{f.body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-foreground/80 group-hover:gap-2 transition-all">
                Open <ArrowRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Embeddable design */}
      <section className="border-y bg-[#efeae3]">
        <div className="mx-auto w-full max-w-4xl px-6 py-16 text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Take it with you
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Any stitched design is a living, interactive canvas. Shuffle the threads,
            then copy an embed and drop it onto your own site — it stays alive.
          </p>
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border bg-background/50 p-4 shadow-sm">
            <StitchWordmark text="hello" interactive showControls scale={3} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <h2 className="text-center font-display text-3xl font-semibold tracking-tight">
          Questions, answered
        </h2>
        <Accordion className="mt-8">
          {FAQ.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base">{item.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <SiteFooter />
    </>
  );
}
