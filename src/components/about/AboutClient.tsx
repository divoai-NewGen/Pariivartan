"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Award, HeartHandshake, Sparkles } from "lucide-react";
import { LuxuryImage } from "@/components/ui/LuxuryImage";
import { OrnamentalDivider } from "@/components/ui/BrandEmblem";
import { EDITORIAL_EASE, MaskedHeading } from "@/components/ui/EditorialReveal";
import { EDITORIAL_BANNERS } from "@/config/media";

const PILLARS = [
  {
    icon: Award,
    title: "Pure Handloom Provenance",
    text: "Direct partnerships with master weaving guilds ensure authentic pure silk warps, crisp korvai joins, and certified craftsmanship.",
  },
  {
    icon: HeartHandshake,
    title: "Fair Artisan Stewardship",
    text: "Every loom commission provides fair, consistent livelihoods and preserves rare kadhua and tapestry techniques for the next generation.",
  },
  {
    icon: Sparkles,
    title: "Heirloom Presentation",
    text: "Delivered with complimentary breathable muslin storage pouches, silk care cards, and concierge bridal trousseau assistance.",
  },
];

export function AboutClient() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Heritage Portrait with Ken Burns Reveal */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05 }
          }
          animate={{
            opacity: 1,
            scale: 1,
            transition: {
              duration: prefersReducedMotion ? 0.25 : 1.15,
              ease: EDITORIAL_EASE,
            },
          }}
          className="lg:col-span-6 aspect-[1199/1312] rounded-sm overflow-hidden border border-[#CCA888]/60 bg-[#500E14] will-change-transform"
        >
          <LuxuryImage
            asset={EDITORIAL_BANNERS.aboutHeritage}
            fill
            priority
            className="w-full h-full"
            imgClassName="object-cover object-top"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </motion.div>

        {/* Right Editorial Narrative with Staggered Luxury Text Reveals */}
        <div className="lg:col-span-6 space-y-5">
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.6,
                delay: prefersReducedMotion ? 0 : 0.12,
                ease: EDITORIAL_EASE,
              },
            }}
            className="flex items-center gap-3"
          >
            <span className="h-[1px] w-7 bg-[#CCA888]" />
            <p className="text-xs uppercase tracking-[0.2em] text-[#A57554] font-semibold">
              Our Heritage &amp; Craft
            </p>
          </motion.div>

          <MaskedHeading
            text="Elegance Woven with Reverence for the Loom"
            as="h1"
            baseDelay={0.22}
            className="font-serif text-3xl sm:text-5xl font-semibold text-[#240F07] leading-tight"
          />

          <motion.p
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 15 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.65,
                delay: prefersReducedMotion ? 0 : 0.5,
                ease: EDITORIAL_EASE,
              },
            }}
            className="text-sm sm:text-base text-[#240F07]/85 leading-relaxed"
          >
            Pariivartan was born from a simple conviction: a truly memorable
            saree carries the unhurried devotion of the hands that wove it.
            Working directly with generational karigar families in Varanasi,
            Kanchipuram, Yeola, Chanderi, and Maheshwar, we curate small-batch
            heirloom drapes crafted in pure mulberry silk, handspun linen, and
            authentic zari.
          </motion.p>

          <motion.p
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 15 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.65,
                delay: prefersReducedMotion ? 0 : 0.62,
                ease: EDITORIAL_EASE,
              },
            }}
            className="text-sm sm:text-base text-[#240F07]/85 leading-relaxed"
          >
            Each Pariivartan saree passes a 14-point loom inspection, is finished
            with hand-knotted pallu tassels, and arrives nestled in unbleached
            cotton muslin so it remains luminous for decades.
          </motion.p>

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 10 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.74,
                ease: EDITORIAL_EASE,
              },
            }}
            className="pt-2"
          >
            <Link
              href="/collections"
              className="group inline-flex items-center gap-2 px-7 py-3 bg-[#500E14] hover:bg-[#3B090E] text-[#FFFBF0] text-sm font-medium tracking-wide rounded-sm transition-colors duration-300"
            >
              <span>Explore Our Weaves</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Three Pillars */}
      <section className="mt-16 pt-12 border-t border-[#CCA888]/40">
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
          }
          whileInView={{
            opacity: 1,
            y: 0,
            transition: {
              duration: prefersReducedMotion ? 0.2 : 0.65,
              ease: EDITORIAL_EASE,
            },
          }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <OrnamentalDivider title="The Pariivartan Promise" />
        </motion.div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: prefersReducedMotion ? 0.2 : 0.6,
                    delay: prefersReducedMotion ? 0 : idx * 0.1,
                    ease: EDITORIAL_EASE,
                  },
                }}
                viewport={{ once: true, amount: 0.2 }}
                className="bg-[#FFFBF0] border border-[#CCA888]/50 rounded-sm p-6 transition-transform duration-300 hover:-translate-y-1 hover:border-[#CCA888]"
              >
                <Icon className="w-7 h-7 text-[#500E14] mb-3 stroke-[1.5]" />
                <h2 className="font-serif text-2xl font-semibold text-[#240F07]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm text-[#240F07]/80 leading-relaxed">
                  {pillar.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
