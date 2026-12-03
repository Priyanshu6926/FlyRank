"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CRAWL_FREQUENCIES,
  DEFAULT_WORKSPACE_SETTINGS,
  LOCALES,
  SEARCH_ENGINES,
  loadWorkspaceSettings,
  normalizeDomain,
  parseCompetitorDomains,
  saveWorkspaceSettings,
  workspaceSettingsSchema,
  type WorkspaceSettings,
} from "@/lib/settings-schema";

const FIELD_ORDER: ReadonlyArray<keyof WorkspaceSettings> = [
  "projectName",
  "primaryDomain",
  "searchEngine",
  "locale",
  "crawlFrequency",
  "competitorDomains",
  "emailAlertsEnabled",
  "alertEmail",
  "rankDropThreshold",
];

const FIELD_LABELS: Record<keyof WorkspaceSettings, string> = {
  projectName: "Project Name",
  primaryDomain: "Primary Domain",
  searchEngine: "Search Engine",
  locale: "Target Locale",
  crawlFrequency: "Crawl Frequency",
  competitorDomains: "Competitor Domains",
  emailAlertsEnabled: "Email Alerts",
  alertEmail: "Alert Email",
  rankDropThreshold: "Rank Drop Threshold",
};

function getDescribedBy(hasError: boolean, errorId: string, helperId?: string): string | undefined {
  if (hasError && helperId) {
    return `${errorId} ${helperId}`;
  }
  if (hasError) {
    return errorId;
  }
  return helperId;
}

export function WorkspaceSettingsForm() {
  const [saveMessage, setSaveMessage] = useState<string>("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isDirty, isSubmitted, isSubmitting },
  } = useForm<WorkspaceSettings>({
    resolver: zodResolver(workspaceSettingsSchema),
    defaultValues: DEFAULT_WORKSPACE_SETTINGS,
    mode: "onSubmit",
  });

  useEffect(() => {
    const persisted = loadWorkspaceSettings();
    reset(persisted);
  }, [reset]);

  const emailAlertsEnabled = useWatch({ control, name: "emailAlertsEnabled" });

  const errorEntries = FIELD_ORDER.flatMap((field) => {
    const err = errors[field];
    if (!err?.message) {
      return [];
    }
    return [{ field, label: FIELD_LABELS[field], message: err.message }];
  });

  const onValid = (data: WorkspaceSettings) => {
    const normalized: WorkspaceSettings = {
      ...data,
      primaryDomain: normalizeDomain(data.primaryDomain),
      competitorDomains: parseCompetitorDomains(data.competitorDomains).join(", "),
    };

    saveWorkspaceSettings(normalized);
    reset(normalized);
    setSaveMessage("Project settings saved successfully.");
  };

  const onInvalid = (formErrors: FieldErrors<WorkspaceSettings>) => {
    setSaveMessage("");
    const firstInvalidField = FIELD_ORDER.find((field) => Boolean(formErrors[field]));
    if (firstInvalidField) {
      setFocus(firstInvalidField);
    }
  };

  const handleReset = () => {
    reset(loadWorkspaceSettings());
    setSaveMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit(onValid, onInvalid)}
      noValidate
      className="space-y-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Workspace Configuration
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Configure your tracked domain, crawl cadence, competitors, and rank alert rules.
          </p>
        </div>
        {isDirty ? (
          <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            Unsaved changes
          </span>
        ) : null}
      </div>

      {isSubmitted && errorEntries.length > 0 ? (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
        >
          <p className="font-semibold">Please fix the following errors before saving:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errorEntries.map(({ field, label, message }) => (
              <li key={field}>
                <span className="font-medium">{label}:</span> {message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {saveMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          {saveMessage}
        </div>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="projectName"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Project Name
          </label>
          <input
            id="projectName"
            type="text"
            aria-invalid={Boolean(errors.projectName)}
            aria-describedby={getDescribedBy(
              Boolean(errors.projectName),
              "projectName-error",
              "projectName-help",
            )}
            {...register("projectName")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
          />
          <p id="projectName-help" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            2 to 60 characters.
          </p>
          {errors.projectName?.message ? (
            <p id="projectName-error" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.projectName.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="primaryDomain"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Primary Domain
          </label>
          <input
            id="primaryDomain"
            type="text"
            placeholder="example.com"
            aria-invalid={Boolean(errors.primaryDomain)}
            aria-describedby={getDescribedBy(
              Boolean(errors.primaryDomain),
              "primaryDomain-error",
              "primaryDomain-help",
            )}
            {...register("primaryDomain")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
          />
          <p id="primaryDomain-help" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Protocol and trailing paths are stripped automatically.
          </p>
          {errors.primaryDomain?.message ? (
            <p id="primaryDomain-error" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.primaryDomain.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="searchEngine"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Search Engine
          </label>
          <select
            id="searchEngine"
            aria-invalid={Boolean(errors.searchEngine)}
            aria-describedby={getDescribedBy(Boolean(errors.searchEngine), "searchEngine-error")}
            {...register("searchEngine")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
          >
            {SEARCH_ENGINES.map((engine) => (
              <option key={engine} value={engine}>
                {engine === "youtube"
                  ? "YouTube"
                  : engine.charAt(0).toUpperCase() + engine.slice(1)}
              </option>
            ))}
          </select>
          {errors.searchEngine?.message ? (
            <p id="searchEngine-error" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.searchEngine.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="locale"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Target Locale
          </label>
          <select
            id="locale"
            aria-invalid={Boolean(errors.locale)}
            aria-describedby={getDescribedBy(Boolean(errors.locale), "locale-error")}
            {...register("locale")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
          >
            {LOCALES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          {errors.locale?.message ? (
            <p id="locale-error" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.locale.message}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="crawlFrequency"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Crawl Frequency
          </label>
          <select
            id="crawlFrequency"
            aria-invalid={Boolean(errors.crawlFrequency)}
            aria-describedby={getDescribedBy(
              Boolean(errors.crawlFrequency),
              "crawlFrequency-error",
            )}
            {...register("crawlFrequency")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100 sm:max-w-xs"
          >
            {CRAWL_FREQUENCIES.map((freq) => (
              <option key={freq} value={freq}>
                {freq.charAt(0).toUpperCase() + freq.slice(1)}
              </option>
            ))}
          </select>
          {errors.crawlFrequency?.message ? (
            <p
              id="crawlFrequency-error"
              className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errors.crawlFrequency.message}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="competitorDomains"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
          >
            Competitor Domains
          </label>
          <textarea
            id="competitorDomains"
            rows={3}
            placeholder="competitor1.com, competitor2.com"
            aria-invalid={Boolean(errors.competitorDomains)}
            aria-describedby={getDescribedBy(
              Boolean(errors.competitorDomains),
              "competitorDomains-error",
              "competitorDomains-help",
            )}
            {...register("competitorDomains")}
            className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
          />
          <p id="competitorDomains-help" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Separate up to 5 domains with commas or new lines. Cannot include your primary domain.
          </p>
          {errors.competitorDomains?.message ? (
            <p
              id="competitorDomains-error"
              className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {errors.competitorDomains.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <div className="flex items-start gap-3">
          <input
            id="emailAlertsEnabled"
            type="checkbox"
            aria-invalid={Boolean(errors.emailAlertsEnabled)}
            aria-describedby={getDescribedBy(
              Boolean(errors.emailAlertsEnabled),
              "emailAlertsEnabled-error",
              "emailAlertsEnabled-help",
            )}
            {...register("emailAlertsEnabled")}
            className="mt-1 h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <div>
            <label
              htmlFor="emailAlertsEnabled"
              className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              Enable Email Alerts
            </label>
            <p
              id="emailAlertsEnabled-help"
              className="text-xs text-zinc-500 dark:text-zinc-400"
            >
              Receive an email notification when tracked rankings drop beyond your threshold.
            </p>
            {errors.emailAlertsEnabled?.message ? (
              <p
                id="emailAlertsEnabled-error"
                className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.emailAlertsEnabled.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="alertEmail"
              className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              Alert Email
            </label>
            <input
              id="alertEmail"
              type="email"
              placeholder="alerts@example.com"
              aria-invalid={Boolean(errors.alertEmail)}
              aria-describedby={getDescribedBy(
                Boolean(errors.alertEmail),
                "alertEmail-error",
                "alertEmail-help",
              )}
              {...register("alertEmail")}
              className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
            />
            <p id="alertEmail-help" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {emailAlertsEnabled
                ? "Required while email alerts are enabled."
                : "Optional when email alerts are disabled."}
            </p>
            {errors.alertEmail?.message ? (
              <p
                id="alertEmail-error"
                className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.alertEmail.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="rankDropThreshold"
              className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              Rank Drop Threshold
            </label>
            <input
              id="rankDropThreshold"
              type="number"
              min={1}
              max={50}
              step={1}
              aria-invalid={Boolean(errors.rankDropThreshold)}
              aria-describedby={getDescribedBy(
                Boolean(errors.rankDropThreshold),
                "rankDropThreshold-error",
                "rankDropThreshold-help",
              )}
              {...register("rankDropThreshold", {
                setValueAs: (value: string) => {
                  if (value === "" || value === null || value === undefined) {
                    return undefined;
                  }
                  const parsed = Number(value);
                  return Number.isNaN(parsed) ? NaN : parsed;
                },
              })}
              className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-xs focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 aria-[invalid=true]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100"
            />
            <p
              id="rankDropThreshold-help"
              className="mt-1 text-xs text-zinc-500 dark:text-zinc-400"
            >
              {emailAlertsEnabled
                ? "Whole number from 1 to 50 positions (required)."
                : "Whole number from 1 to 50 positions."}
            </p>
            {errors.rankDropThreshold?.message ? (
              <p
                id="rankDropThreshold-error"
                className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
              >
                {errors.rankDropThreshold.message}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Save Settings
        </button>
      </div>
    </form>
  );
}
