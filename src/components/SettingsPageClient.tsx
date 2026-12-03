"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { SettingsForm } from "@/components/SettingsForm";
import {
  DEFAULT_SETTINGS,
  FlyRankSettings,
} from "@/lib/settings-validation";

const STORAGE_KEY = "flyrank:settings:v1";
const STORAGE_EVENT = "flyrank-settings-updated";

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

export function SettingsPageClient() {
  const rawSettings = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  let initialSettings = DEFAULT_SETTINGS;
  if (rawSettings) {
    try {
      const parsed = JSON.parse(rawSettings) as Partial<FlyRankSettings>;
      initialSettings = { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      initialSettings = DEFAULT_SETTINGS;
    }
  }

  async function handleSave(settings: FlyRankSettings) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400"
            >
              FlyRank
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Settings
            </span>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Workspace Settings
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            Manage rank tracking, competitor domains, AI SEO insights, and
            alerting preferences for your FlyRank workspace.
          </p>
        </div>

        <SettingsForm
          key={rawSettings ?? "default"}
          initialSettings={initialSettings}
          onSave={handleSave}
        />
      </main>
    </div>
  );
}
