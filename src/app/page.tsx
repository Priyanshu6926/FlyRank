import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 font-sans dark:bg-black">
      <main className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-10 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          FlyRank SEO Intelligence
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          AI-Powered Rank Tracking &amp; SERP Analytics
        </h1>
        <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Monitor keyword positions across desktop and mobile, benchmark
          competitor domains, and configure automated AI SEO recommendations.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/settings"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Open Workspace Settings
          </Link>
        </div>
      </main>
    </div>
  );
}
