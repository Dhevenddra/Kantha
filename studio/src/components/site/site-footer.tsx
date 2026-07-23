import Link from "next/link";
import { Code2 } from "lucide-react";
import { StitchLogo } from "./stitch-logo";
import { BRAND, NAV } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-2">
            <StitchLogo size={30} />
            <span className="font-display text-xl font-semibold">{BRAND.name}</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">{BRAND.description}</p>
        </div>

        <nav className="flex flex-col gap-2 text-sm">
          <span className="mb-1 font-medium">Explore</span>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <span className="mb-1 font-medium">Project</span>
          <a
            href="https://github.com/Dhevenddra/Kantha"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Code2 className="size-4" /> Source
          </a>
          <span className="text-muted-foreground">MIT licensed</span>
        </div>
      </div>

      <div className="border-t border-border/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} {BRAND.name}. Woven with thread and code.
          </span>
          <span>A homage to Sarvam Epoch&rsquo;s stitched design language.</span>
        </div>
      </div>
    </footer>
  );
}
