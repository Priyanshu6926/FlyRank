"use client";

import React, { useState } from "react";
import {
  AiFocus,
  DEFAULT_SETTINGS,
  DeviceTarget,
  FlyRankSettings,
  SearchRegion,
  SettingsField,
  SettingsValidationErrors,
  TrackingFrequency,
  sanitizeSettings,
  validateField,
  validateSettingsForm,
} from "@/lib/settings-validation";

export interface SettingsFormProps {
  initialSettings?: FlyRankSettings;
  onSave?: (settings: FlyRankSettings) => Promise<void> | void;
}

const REGION_OPTIONS: { value: SearchRegion; label: string }[] = [
  { value: "US", label: "United States (google.com)" },
  { value: "UK", label: "United Kingdom (google.co.uk)" },
  { value: "CA", label: "Canada (google.ca)" },
  { value: "DE", label: "Germany (google.de)" },
  { value: "IN", label: "India (google.co.in)" },
  { value: "AU", label: "Australia (google.com.au)" },
  { value: "GLOBAL", label: "Global (All Regions)" },
];

const FREQUENCY_OPTIONS: { value: TrackingFrequency; label: string }[] = [
  { value: "hourly", label: "Hourly (Real-time SERP)" },
  { value: "daily", label: "Daily (Recommended)" },
  { value: "weekly", label: "Weekly" },
];

const DEVICE_OPTIONS: { value: DeviceTarget; label: string }[] = [
  { value: "both", label: "Desktop & Mobile" },
  { value: "desktop", label: "Desktop Only" },
  { value: "mobile", label: "Mobile Only" },
];

const AI_FOCUS_OPTIONS: { value: AiFocus; label: string }[] = [
  { value: "balanced", label: "Balanced (Content & Technical)" },
  { value: "technical", label: "Technical SEO & Crawl Health" },
  { value: "content", label: "Content & Keyword Intent" },
];

export function SettingsForm({
  initialSettings = DEFAULT_SETTINGS,
  onSave,
}: SettingsFormProps) {
  const [values, setValues] = useState<FlyRankSettings>(initialSettings);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<SettingsField, boolean>>>(
    {},
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const inputBaseClass =
    "w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-zinc-900 shadow-xs transition-colors focus:outline-none focus:ring-2 dark:bg-zinc-900 dark:text-zinc-100";
  const inputNormalClass =
    "border-zinc-300 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-zinc-700";
  const inputErrorClass =
    "border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-400";

  function updateField<K extends SettingsField>(
    field: K,
    nextValue: FlyRankSettings[K],
  ) {
    const nextValues: FlyRankSettings = { ...values, [field]: nextValue };
    setValues(nextValues);
    setStatus(null);

    setErrors((prev) => {
      const next = { ...prev };
      if (touched[field] || prev[field]) {
        const fieldError = validateField(field, nextValues);
        if (fieldError) {
          next[field] = fieldError;
        } else {
          delete next[field];
        }
      }
      if (
        field === "primaryDomain" &&
        (touched.competitorDomains || prev.competitorDomains)
      ) {
        const compError = validateField("competitorDomains", nextValues);
        if (compError) {
          next.competitorDomains = compError;
        } else {
          delete next.competitorDomains;
        }
      }
      if (field === "enableRankDropAlerts" && !nextValue) {
        delete next.rankDropThreshold;
      }
      return next;
    });
  }

  function handleBlur(field: SettingsField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldError = validateField(field, values);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldError) {
        next[field] = fieldError;
      } else {
        delete next[field];
      }
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const validationErrors = validateSettingsForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const allTouched: Partial<Record<SettingsField, boolean>> = {};
      for (const key of Object.keys(validationErrors) as SettingsField[]) {
        allTouched[key] = true;
      }
      setTouched((prev) => ({ ...prev, ...allTouched }));
      setStatus({
        type: "error",
        text: "Please fix the highlighted validation errors before saving.",
      });
      return;
    }

    const sanitized = sanitizeSettings(values);
    setValues(sanitized);
    setErrors({});
    setIsSubmitting(true);

    try {
      await onSave?.(sanitized);
      setStatus({
        type: "success",
        text: "Settings saved successfully.",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save settings.";
      setStatus({
        type: "error",
        text: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setValues(DEFAULT_SETTINGS);
    setErrors({});
    setTouched({});
    setStatus(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="FlyRank Settings Form"
      className="space-y-8"
    >
      {status && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            status.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200"
          }`}
        >
          {status.text}
        </div>
      )}

      {/* Section 1: Workspace & Domain Profile */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-5 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Workspace &amp; Domain Profile
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Configure your primary tracked domain, region, and alert contact.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="workspaceName"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Workspace Name <span className="text-red-500">*</span>
            </label>
            <input
              id="workspaceName"
              name="workspaceName"
              type="text"
              value={values.workspaceName}
              onChange={(e) => updateField("workspaceName", e.target.value)}
              onBlur={() => handleBlur("workspaceName")}
              aria-invalid={Boolean(errors.workspaceName)}
              aria-describedby={
                errors.workspaceName ? "workspaceName-error" : undefined
              }
              placeholder="e.g. Acme Growth SEO"
              className={`${inputBaseClass} ${
                errors.workspaceName ? inputErrorClass : inputNormalClass
              }`}
            />
            {errors.workspaceName && (
              <p
                id="workspaceName-error"
                role="alert"
                className="mt-1.5 text-xs text-red-600 dark:text-red-400"
              >
                {errors.workspaceName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="primaryDomain"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Primary Domain <span className="text-red-500">*</span>
            </label>
            <input
              id="primaryDomain"
              name="primaryDomain"
              type="text"
              value={values.primaryDomain}
              onChange={(e) => updateField("primaryDomain", e.target.value)}
              onBlur={() => handleBlur("primaryDomain")}
              aria-invalid={Boolean(errors.primaryDomain)}
              aria-describedby={
                errors.primaryDomain ? "primaryDomain-error" : undefined
              }
              placeholder="e.g. acme.com"
              className={`${inputBaseClass} ${
                errors.primaryDomain ? inputErrorClass : inputNormalClass
              }`}
            />
            {errors.primaryDomain && (
              <p
                id="primaryDomain-error"
                role="alert"
                className="mt-1.5 text-xs text-red-600 dark:text-red-400"
              >
                {errors.primaryDomain}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="alertEmail"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Alert Email <span className="text-red-500">*</span>
            </label>
            <input
              id="alertEmail"
              name="alertEmail"
              type="email"
              value={values.alertEmail}
              onChange={(e) => updateField("alertEmail", e.target.value)}
              onBlur={() => handleBlur("alertEmail")}
              aria-invalid={Boolean(errors.alertEmail)}
              aria-describedby={
                errors.alertEmail ? "alertEmail-error" : undefined
              }
              placeholder="seo-alerts@acme.com"
              className={`${inputBaseClass} ${
                errors.alertEmail ? inputErrorClass : inputNormalClass
              }`}
            />
            {errors.alertEmail && (
              <p
                id="alertEmail-error"
                role="alert"
                className="mt-1.5 text-xs text-red-600 dark:text-red-400"
              >
                {errors.alertEmail}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="searchRegion"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Target Search Region
            </label>
            <select
              id="searchRegion"
              name="searchRegion"
              value={values.searchRegion}
              onChange={(e) =>
                updateField("searchRegion", e.target.value as SearchRegion)
              }
              className={`${inputBaseClass} ${inputNormalClass}`}
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Section 2: Rank Tracking & Competitors */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-5 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Rank Tracking &amp; Competitors
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Control SERP crawl cadence, device targets, keyword quota, and
            competitor benchmarking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="trackingFrequency"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tracking Frequency
            </label>
            <select
              id="trackingFrequency"
              name="trackingFrequency"
              value={values.trackingFrequency}
              onChange={(e) =>
                updateField(
                  "trackingFrequency",
                  e.target.value as TrackingFrequency,
                )
              }
              className={`${inputBaseClass} ${inputNormalClass}`}
            >
              {FREQUENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="deviceTarget"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Device Target
            </label>
            <select
              id="deviceTarget"
              name="deviceTarget"
              value={values.deviceTarget}
              onChange={(e) =>
                updateField("deviceTarget", e.target.value as DeviceTarget)
              }
              className={`${inputBaseClass} ${inputNormalClass}`}
            >
              {DEVICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="maxKeywords"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Max Keywords Quota <span className="text-red-500">*</span>
            </label>
            <input
              id="maxKeywords"
              name="maxKeywords"
              type="number"
              min={10}
              max={50000}
              value={Number.isNaN(values.maxKeywords) ? "" : values.maxKeywords}
              onChange={(e) => {
                const parsed =
                  e.target.value === "" ? NaN : Number(e.target.value);
                updateField("maxKeywords", parsed);
              }}
              onBlur={() => handleBlur("maxKeywords")}
              aria-invalid={Boolean(errors.maxKeywords)}
              aria-describedby={
                errors.maxKeywords ? "maxKeywords-error" : undefined
              }
              className={`${inputBaseClass} ${
                errors.maxKeywords ? inputErrorClass : inputNormalClass
              }`}
            />
            {errors.maxKeywords && (
              <p
                id="maxKeywords-error"
                role="alert"
                className="mt-1.5 text-xs text-red-600 dark:text-red-400"
              >
                {errors.maxKeywords}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="competitorDomains"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Competitor Domains
          </label>
          <input
            id="competitorDomains"
            name="competitorDomains"
            type="text"
            value={values.competitorDomains}
            onChange={(e) => updateField("competitorDomains", e.target.value)}
            onBlur={() => handleBlur("competitorDomains")}
            aria-invalid={Boolean(errors.competitorDomains)}
            aria-describedby={
              errors.competitorDomains
                ? "competitorDomains-error"
                : "competitorDomains-hint"
            }
            placeholder="competitor1.com, competitor2.io"
            className={`${inputBaseClass} ${
              errors.competitorDomains ? inputErrorClass : inputNormalClass
            }`}
          />
          <p
            id="competitorDomains-hint"
            className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400"
          >
            Optional. Comma-separated list of up to 5 domains to benchmark
            against.
          </p>
          {errors.competitorDomains && (
            <p
              id="competitorDomains-error"
              role="alert"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {errors.competitorDomains}
            </p>
          )}
        </div>
      </section>

      {/* Section 3: AI Insights & Alerting */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-5 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            AI Insights &amp; Alerting
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Tune LLM-generated SEO recommendations and ranking change alerts.
          </p>
        </div>

        <div className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                id="enableAiInsights"
                name="enableAiInsights"
                type="checkbox"
                checked={values.enableAiInsights}
                onChange={(e) =>
                  updateField("enableAiInsights", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Enable AI SEO Recommendations
                </span>
                <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                  Automatically generate action plans when SERP positions shift.
                </span>
              </span>
            </label>

            {values.enableAiInsights && (
              <div className="sm:w-64">
                <label
                  htmlFor="aiFocus"
                  className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  AI Recommendation Focus
                </label>
                <select
                  id="aiFocus"
                  name="aiFocus"
                  value={values.aiFocus}
                  onChange={(e) =>
                    updateField("aiFocus", e.target.value as AiFocus)
                  }
                  className={`${inputBaseClass} ${inputNormalClass}`}
                >
                  {AI_FOCUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                id="enableRankDropAlerts"
                name="enableRankDropAlerts"
                type="checkbox"
                checked={values.enableRankDropAlerts}
                onChange={(e) =>
                  updateField("enableRankDropAlerts", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Rank Drop Alerts
                </span>
                <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                  Notify when a tracked keyword drops beyond the threshold.
                </span>
              </span>
            </label>

            {values.enableRankDropAlerts && (
              <div className="sm:w-64">
                <label
                  htmlFor="rankDropThreshold"
                  className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Drop Threshold (positions)
                </label>
                <input
                  id="rankDropThreshold"
                  name="rankDropThreshold"
                  type="number"
                  min={1}
                  max={50}
                  value={
                    Number.isNaN(values.rankDropThreshold)
                      ? ""
                      : values.rankDropThreshold
                  }
                  onChange={(e) => {
                    const parsed =
                      e.target.value === "" ? NaN : Number(e.target.value);
                    updateField("rankDropThreshold", parsed);
                  }}
                  onBlur={() => handleBlur("rankDropThreshold")}
                  aria-invalid={Boolean(errors.rankDropThreshold)}
                  aria-describedby={
                    errors.rankDropThreshold
                      ? "rankDropThreshold-error"
                      : undefined
                  }
                  className={`${inputBaseClass} ${
                    errors.rankDropThreshold ? inputErrorClass : inputNormalClass
                  }`}
                />
                {errors.rankDropThreshold && (
                  <p
                    id="rankDropThreshold-error"
                    role="alert"
                    className="mt-1 text-xs text-red-600 dark:text-red-400"
                  >
                    {errors.rankDropThreshold}
                  </p>
                )}
              </div>
            )}
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id="enableWeeklyDigest"
              name="enableWeeklyDigest"
              type="checkbox"
              checked={values.enableWeeklyDigest}
              onChange={(e) =>
                updateField("enableWeeklyDigest", e.target.checked)
              }
              className="mt-1 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Weekly Performance Digest
              </span>
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                Receive a Monday morning summary of top movers and AI wins.
              </span>
            </span>
          </label>

          <div>
            <label
              htmlFor="webhookUrl"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Alert Webhook URL
            </label>
            <input
              id="webhookUrl"
              name="webhookUrl"
              type="url"
              value={values.webhookUrl}
              onChange={(e) => updateField("webhookUrl", e.target.value)}
              onBlur={() => handleBlur("webhookUrl")}
              aria-invalid={Boolean(errors.webhookUrl)}
              aria-describedby={
                errors.webhookUrl ? "webhookUrl-error" : "webhookUrl-hint"
              }
              placeholder="https://hooks.slack.com/services/..."
              className={`${inputBaseClass} ${
                errors.webhookUrl ? inputErrorClass : inputNormalClass
              }`}
            />
            <p
              id="webhookUrl-hint"
              className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400"
            >
              Optional. Send real-time rank alert payloads to Slack, Discord, or
              a custom endpoint.
            </p>
            {errors.webhookUrl && (
              <p
                id="webhookUrl-error"
                role="alert"
                className="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {errors.webhookUrl}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Reset to Defaults
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
