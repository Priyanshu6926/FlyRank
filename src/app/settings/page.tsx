import type { Metadata } from "next";
import Link from "next/link";
import { WorkspaceSettingsForm } from "@/components/WorkspaceSettingsForm";

export const metadata: Metadata = {
  title: "Project Settings | FlyRank",
  description: "Configure your FlyRank project domain, crawl settings, competitors, and alerts.",
};

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 px-4 py-10 font-sans dark:bg-black sm:px-6 lg:px-8">
      <main className="mx-auto w-full max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              ← Back to Home
            </Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Project Settings
            </h1>
          </div>
        </div>

        <WorkspaceSettingsForm />
      </main>
    </div>
  );
}
