"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { LuxuryImage } from "@/components/ui/LuxuryImage";
import { EDITORIAL_EASE, MaskedHeading } from "@/components/ui/EditorialReveal";
import { EDITORIAL_BANNERS } from "@/config/media";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Please enter a brief subject"),
  message: z.string().min(10, "Please share a few details (min 10 characters)"),
});

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async () => {
    setSubmitted(true);
    reset();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header Concierge Banner with Homepage-style Editorial Text Reveal */}
      <div className="relative overflow-hidden rounded-sm border border-[#CCA888]/60 bg-[#FAEAD9] mb-10">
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
          className="absolute inset-0 will-change-transform"
        >
          <LuxuryImage
            asset={EDITORIAL_BANNERS.contactBanner}
            fill
            priority
            className="w-full h-full"
            imgClassName="object-cover object-right"
            sizes="(max-width: 1152px) 100vw, 1152px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FBF4E8]/92 via-[#FBF4E8]/78 via-[58%] to-transparent md:from-[#FBF4E8]/55 md:via-[#FBF4E8]/20 md:to-transparent" />
        </motion.div>

        <div className="relative z-10 px-6 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-11 max-w-2xl">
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
              Dedicated Concierge
            </p>
          </motion.div>

          <MaskedHeading
            text="Contact Our Atelier"
            as="h1"
            baseDelay={0.24}
            className="mt-1.5 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#240F07] leading-tight"
          />

          <motion.p
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.2 : 0.6,
                delay: prefersReducedMotion ? 0 : 0.48,
                ease: EDITORIAL_EASE,
              },
            }}
            className="mt-2.5 text-sm text-[#240F07]/85 max-w-xl leading-relaxed"
          >
            Whether you are curating a bridal trousseau, seeking weave advice,
            or checking an existing order, our textile stylists are delighted to
            assist.
          </motion.p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Atelier Info */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }
          }
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: prefersReducedMotion ? 0.2 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.32,
              ease: EDITORIAL_EASE,
            },
          }}
          className="lg:col-span-5 bg-[#500E14] text-[#FFFBF0] rounded-sm p-7 sm:p-8 space-y-6 h-fit"
        >
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#FFFBF0]">
              Pariivartan Heritage Flagship
            </h2>
            <p className="mt-1 text-xs text-[#FAEAD9]/80">
              Private bridal styling appointments available upon request.
            </p>
          </div>

          <div className="space-y-4 text-sm text-[#FAEAD9]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#CCA888] shrink-0 mt-1" />
              <p>
                Ground Floor, Hajipur-Muzaffarpur Highway (NH 22), Near Sheet
                Basant Petrol Pump, Gorhia Chaman, Mile Stone: 23/7, Vaishali,
                Bihar - 844114
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#CCA888] shrink-0 mt-1" />
              <p>+91 88604 88004</p>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#CCA888] shrink-0 mt-1" />
              <p>pariiivartan@gmail.com</p>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#CCA888] shrink-0 mt-1" />
              <p>Monday – Saturday: 10:00 AM to 7:00 PM IST</p>
            </div>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }
          }
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: prefersReducedMotion ? 0.2 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.44,
              ease: EDITORIAL_EASE,
            },
          }}
          className="lg:col-span-7 bg-[#FFFBF0] border border-[#CCA888]/55 rounded-sm p-6 sm:p-8"
        >
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#3C6A36] mx-auto" />
              <h2 className="font-serif text-2xl font-semibold text-[#240F07]">
                Message Received
              </h2>
              <p className="text-sm text-[#240F07]/75 max-w-md mx-auto">
                Thank you for reaching out. A Pariivartan concierge specialist
                will respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-3 px-5 py-2 border border-[#500E14] text-[#500E14] text-xs font-medium rounded-sm"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 px-3.5 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#500E14]"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#500E14]">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 px-3.5 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#500E14]"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#500E14]">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    {...register("phone")}
                    className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 px-3.5 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#500E14]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    placeholder="Bridal Trousseau / Order Help"
                    {...register("subject")}
                    className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 px-3.5 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#500E14]"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-[#500E14]">
                      {errors.subject.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#240F07]/75 mb-1">
                  Message *
                </label>
                <textarea
                  rows={4}
                  {...register("message")}
                  className="w-full bg-[#FBF4E8] border border-[#CCA888]/70 px-3.5 py-2.5 text-sm rounded-sm focus:outline-none focus:border-[#500E14]"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#500E14]">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-7 py-2.5 bg-[#500E14] hover:bg-[#3B090E] text-[#FFFBF0] text-sm font-medium rounded-sm transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
