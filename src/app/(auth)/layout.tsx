import type { ReactNode } from "react";
import { connection } from "next/server";
import { AuthExperience } from "@/components/auth/AuthExperience";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  await connection();
  return <AuthExperience>{children}</AuthExperience>;
}
