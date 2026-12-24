import type { Metadata } from "next";
import { AboutClient } from "@/components/about/AboutClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the Pariivartan heritage—partnering directly with master handloom weavers across Varanasi, Kanchipuram, Yeola, and Chanderi.",
};

export default function AboutPage() {
  return <AboutClient />;
}
