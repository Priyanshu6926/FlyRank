import { z } from "zod";

export const SEARCH_ENGINES = ["google", "bing", "youtube"] as const;
export const LOCALES = ["en-US", "en-GB", "de-DE", "fr-FR"] as const;
export const CRAWL_FREQUENCIES = ["daily", "weekly", "manual"] as const;

export const SETTINGS_STORAGE_KEY = "flyrank:workspace-settings";

const IPV4_REGEX = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const DOMAIN_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_REGEX = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;
const EMAIL_SCHEMA = z.string().email();

/**
 * Normalizes a raw domain or URL input into a lowercase hostname without protocol or path.
 */
export function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.+$/, "")
    .toLowerCase();
}

/**
 * Validates that a normalized domain string is a valid public domain name.
 * Rejects empty values, whitespace, localhost, IPv4 addresses, and missing TLDs.
 */
export function isValidPublicDomain(domain: string): boolean {
  if (!domain || domain.length > 253 || /\s/.test(domain)) {
    return false;
  }

  if (domain === "localhost" || domain.endsWith(".localhost")) {
    return false;
  }

  if (IPV4_REGEX.test(domain)) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return false;
  }

  if (!labels.every((label) => DOMAIN_LABEL_REGEX.test(label))) {
    return false;
  }

  const tld = labels[labels.length - 1];
  return TLD_REGEX.test(tld);
}

/**
 * Parses a comma- or newline-separated string of domains into normalized, deduplicated hostnames.
 */
export function parseCompetitorDomains(raw: string): string[] {
  const normalized = raw
    .split(/[,\n]+/)
    .map((entry) => normalizeDomain(entry))
    .filter((entry) => entry.length > 0);

  return Array.from(new Set(normalized));
}

export const workspaceSettingsSchema = z
  .object({
    projectName: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(60, "Project name must be 60 characters or fewer"),
    primaryDomain: z
      .string()
      .transform((val) => normalizeDomain(val))
      .refine((val) => isValidPublicDomain(val), {
        message: "Enter a valid public domain (e.g., example.com)",
      }),
    searchEngine: z.enum(SEARCH_ENGINES, {
      error: "Select a valid search engine",
    }),
    locale: z.enum(LOCALES, {
      error: "Select a valid locale",
    }),
    crawlFrequency: z.enum(CRAWL_FREQUENCIES, {
      error: "Select a valid crawl frequency",
    }),
    competitorDomains: z.string(),
    emailAlertsEnabled: z.boolean(),
    alertEmail: z.string().trim(),
    rankDropThreshold: z.number().optional(),
  })
  .superRefine((data, ctx) => {
    const competitors = parseCompetitorDomains(data.competitorDomains);

    for (const competitor of competitors) {
      if (!isValidPublicDomain(competitor)) {
        ctx.addIssue({
          code: "custom",
          path: ["competitorDomains"],
          message: `Invalid competitor domain: "${competitor}"`,
        });
        break;
      }
    }

    if (competitors.length > 5) {
      ctx.addIssue({
        code: "custom",
        path: ["competitorDomains"],
        message: "You can add at most 5 competitor domains",
      });
    }

    if (data.primaryDomain && competitors.includes(data.primaryDomain)) {
      ctx.addIssue({
        code: "custom",
        path: ["competitorDomains"],
        message: "Competitor domains cannot include your primary domain",
      });
    }

    if (data.emailAlertsEnabled) {
      if (!data.alertEmail || !EMAIL_SCHEMA.safeParse(data.alertEmail).success) {
        ctx.addIssue({
          code: "custom",
          path: ["alertEmail"],
          message: "Enter a valid alert email address",
        });
      }

      if (
        data.rankDropThreshold === undefined ||
        !Number.isInteger(data.rankDropThreshold) ||
        data.rankDropThreshold < 1 ||
        data.rankDropThreshold > 50
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["rankDropThreshold"],
          message: "Rank drop threshold must be a whole number between 1 and 50",
        });
      }
    }
  });

export type WorkspaceSettings = z.infer<typeof workspaceSettingsSchema>;

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  projectName: "FlyRank Main",
  primaryDomain: "flyrank.com",
  searchEngine: "google",
  locale: "en-US",
  crawlFrequency: "daily",
  competitorDomains: "",
  emailAlertsEnabled: false,
  alertEmail: "",
  rankDropThreshold: 5,
};

/**
 * Loads persisted workspace settings from localStorage, falling back to defaults on SSR or invalid data.
 */
export function loadWorkspaceSettings(): WorkspaceSettings {
  if (typeof window === "undefined") {
    return DEFAULT_WORKSPACE_SETTINGS;
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_WORKSPACE_SETTINGS;
    }

    const parsedJson: unknown = JSON.parse(raw);
    const result = workspaceSettingsSchema.safeParse(parsedJson);
    if (!result.success) {
      return DEFAULT_WORKSPACE_SETTINGS;
    }

    return result.data;
  } catch {
    return DEFAULT_WORKSPACE_SETTINGS;
  }
}

/**
 * Persists validated workspace settings to localStorage.
 */
export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  if (typeof window === "undefined") {
    return;
  }

  const normalized: WorkspaceSettings = {
    ...settings,
    primaryDomain: normalizeDomain(settings.primaryDomain),
    competitorDomains: parseCompetitorDomains(settings.competitorDomains).join(", "),
  };

  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
}
