import type { Metadata } from "next";
import { SettingsPageClient } from "@/components/SettingsPageClient";

export const metadata: Metadata = {
  title: "Settings | FlyRank",
  description:
    "Configure workspace profile, SERP rank tracking, AI SEO insights, and alert preferences.",
};

export default function SettingsPage() {
  return <SettingsPageClient />;
}
