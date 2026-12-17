"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types/trip";

interface AnimatedGalleryProps {
  items: GalleryItem[];
}

type FilterKey = "all" | "mountains" | "forest" | "coast";

const FILTER_TABS: { id: FilterKey; label: string }[] = [
  { id: "all", label: "All Landscapes" },
  { id: "mountains", label: "Mountains & Ridges" },
  { id: "forest", label: "Forest & Camp" },
  { id: "coast", label: "Coastline" },
];

function matchesFilter(item: GalleryItem, filter: FilterKey): boolean {
  if (filter === "all") return true;
  const env = item.environment.toLowerCase();
  if (filter === "mountains") {
    return (
      env.includes("ridge") ||
      env.includes("trek") ||
      env.includes("highland")
    );
  }
  if (filter === "forest") {
    return env.includes("forest") || env.includes("camp");
  }
  if (filter === "coast") {
    return env.includes("konkan") || env.includes("coast");
  }
  return true;
}

export function AnimatedGallery({ items }: AnimatedGalleryProps) {
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filteredItems = useMemo(
    () => items.filter((item) => matchesFilter(item, activeFilter)),
    [items, activeFilter]
  );

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  const activeItem =
    selectedIndex !== null ? filteredItems[selectedIndex] : null;

  return (
    <div>
      {/* Filter tabs */}
      <div
        role="tablist"
        aria-label="Filter gallery by environment"
        className="mb-10 flex flex-wrap items-center gap-2.5 border-b editorial-rule pb-6"
      >
        {FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedIndex(null);
                setActiveFilter(tab.id);
              }}
              className={cn(
                "relative min-h-[44px] border px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-colors",
                isSelected
                  ? "border-gold text-charcoal"
                  : "border-stone/25 bg-forest/30 text-ivory/90 hover:border-gold/60 hover:text-gold"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={prefersReduced ? undefined : "gallery-filter-pill"}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 bg-gold"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Staggered grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item, idx) => (
            <motion.figure
              key={item.id}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{
                duration: 0.5,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.22, 1, 0.36, 1],
              }}
              className={cn(
                "group overflow-hidden border border-stone/18 bg-forest/40 transition-colors duration-300 hover:border-gold/45",
                item.aspect === "wide" && activeFilter === "all"
                  ? "md:col-span-2"
                  : "md:col-span-1"
              )}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Open ${item.title} in gallery lightbox`}
                className="relative block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden",
                    item.aspect === "portrait"
                      ? "aspect-[4/5]"
                      : item.aspect === "wide" && activeFilter === "all"
                        ? "aspect-[16/9]"
                        : "aspect-[16/11]"
                  )}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-[50%_42%] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-charcoal/0 transition-colors duration-300 group-hover:bg-charcoal/20"
                  />
                  <span className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center border border-ivory/35 bg-charcoal/75 text-ivory opacity-90 backdrop-blur-xs transition-all duration-300 group-hover:border-gold group-hover:text-gold sm:opacity-0 sm:group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>

              <figcaption className="flex items-center justify-between gap-4 border-t border-stone/20 bg-charcoal/70 px-5 py-4 text-ivory backdrop-blur-md">
                <div>
                  <p className="font-display text-xl font-medium">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-stone uppercase">
                    {item.environment}
                  </p>
                </div>
                <span className="font-mono text-[10px] tracking-widest text-gold">
                  0{idx + 1}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </div>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activeItem && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.title} — Gallery Lightbox`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/95 p-4 backdrop-blur-md sm:p-8"
            onClick={closeLightbox}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-5xl flex-col border border-stone/20 bg-charcoal text-ivory"
            >
              <div className="flex items-center justify-between border-b border-stone/15 px-5 py-3.5">
                <span className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
                  0{selectedIndex + 1} / 0{filteredItems.length} —{" "}
                  {activeItem.environment}
                </span>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="inline-flex h-10 w-10 items-center justify-center border border-stone/25 text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal sm:max-h-[68vh]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={activeItem.src}
                      alt={activeItem.alt}
                      fill
                      sizes="95vw"
                      className="object-contain"
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous gallery image"
                  className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-stone/30 bg-charcoal/80 text-ivory backdrop-blur-xs transition-colors hover:border-gold hover:text-gold"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next gallery image"
                  className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-stone/30 bg-charcoal/80 text-ivory backdrop-blur-xs transition-colors hover:border-gold hover:text-gold"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between gap-2 border-t border-stone/15 px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-2xl text-ivory">
                    {activeItem.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-stone">{activeItem.alt}</p>
                </div>
                <span className="font-mono text-[10px] tracking-[0.16em] text-stone uppercase">
                  Use ← → keys or Esc
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
