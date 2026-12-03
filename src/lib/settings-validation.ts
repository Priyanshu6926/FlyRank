export type TrackingFrequency = "hourly" | "daily" | "weekly";
export type DeviceTarget = "desktop" | "mobile" | "both";
export type SearchRegion = "US" | "UK" | "CA" | "DE" | "IN" | "AU" | "GLOBAL";
export type AiFocus = "balanced" | "technical" | "content";

export interface FlyRankSettings {
  workspaceName: string;
  primaryDomain: string;
  alertEmail: string;
  searchRegion: SearchRegion;
  trackingFrequency: TrackingFrequency;
  deviceTarget: DeviceTarget;
  maxKeywords: number;
  competitorDomains: string;
  enableAiInsights: boolean;
  aiFocus: AiFocus;
  enableRankDropAlerts: boolean;
  rankDropThreshold: number;
  enableWeeklyDigest: boolean;
  webhookUrl: string;
}

export type SettingsField = keyof FlyRankSettings;
export type SettingsValidationErrors = Partial<Record<SettingsField, string>>;

export const DEFAULT_SETTINGS: FlyRankSettings = {
  workspaceName: "FlyRank Workspace",
  primaryDomain: "example.com",
  alertEmail: "seo-team@example.com",
  searchRegion: "US",
  trackingFrequency: "daily",
  deviceTarget: "both",
  maxKeywords: 500,
  competitorDomains: "",
  enableAiInsights: true,
  aiFocus: "balanced",
  enableRankDropAlerts: true,
  rankDropThreshold: 5,
  enableWeeklyDigest: true,
  webhookUrl: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN_REGEX =
  /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

export function normalizeDomain(input: string): string {
  const trimmed = input.trim().toLowerCase();
  const withoutProtocol = trimmed.replace(/^https?:\/\//, "");
  const withoutPath = withoutProtocol.split("/")[0] ?? "";
  return withoutPath.replace(/^www\./, "");
}

export function isValidDomain(input: string): boolean {
  const normalized = normalizeDomain(input);
  if (!normalized || normalized.length > 253) {
    return false;
  }
  return DOMAIN_REGEX.test(normalized);
}

export function isValidEmail(input: string): boolean {
  return EMAIL_REGEX.test(input.trim());
}

export function isValidHttpUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseCompetitorDomains(input: string): string[] {
  return input
    .split(",")
    .map((entry) => normalizeDomain(entry))
    .filter((entry) => entry.length > 0);
}

export function validateField(
  field: SettingsField,
  values: FlyRankSettings,
): string | undefined {
  switch (field) {
    case "workspaceName": {
      const trimmed = values.workspaceName.trim();
      if (!trimmed) {
        return "Workspace name is required.";
      }
      if (trimmed.length < 2) {
        return "Workspace name must be at least 2 characters.";
      }
      if (trimmed.length > 60) {
        return "Workspace name must be 60 characters or fewer.";
      }
      return undefined;
    }

    case "primaryDomain": {
      const trimmed = values.primaryDomain.trim();
      if (!trimmed) {
        return "Primary domain is required.";
      }
      if (!isValidDomain(trimmed)) {
        return "Enter a valid domain (e.g., acme.com).";
      }
      return undefined;
    }

    case "alertEmail": {
      const trimmed = values.alertEmail.trim();
      if (!trimmed) {
        return "Alert email is required.";
      }
      if (!isValidEmail(trimmed)) {
        return "Enter a valid email address.";
      }
      return undefined;
    }

    case "maxKeywords": {
      if (
        !Number.isFinite(values.maxKeywords) ||
        !Number.isInteger(values.maxKeywords)
      ) {
        return "Max keywords must be a whole number.";
      }
      if (values.maxKeywords < 10 || values.maxKeywords > 50000) {
        return "Max keywords must be between 10 and 50,000.";
      }
      return undefined;
    }

    case "competitorDomains": {
      const rawEntries = values.competitorDomains
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      if (rawEntries.length === 0) {
        return undefined;
      }

      if (rawEntries.length > 5) {
        return "You can track up to 5 competitor domains.";
      }

      const primary = normalizeDomain(values.primaryDomain);
      const seen = new Set<string>();

      for (const entry of rawEntries) {
        if (!isValidDomain(entry)) {
          return `Invalid competitor domain: "${entry}".`;
        }
        const normalized = normalizeDomain(entry);
        if (primary && normalized === primary) {
          return "Competitor domains cannot include your primary domain.";
        }
        if (seen.has(normalized)) {
          return `Duplicate competitor domain: "${normalized}".`;
        }
        seen.add(normalized);
      }
      return undefined;
    }

    case "rankDropThreshold": {
      if (!values.enableRankDropAlerts) {
        return undefined;
      }
      if (
        !Number.isFinite(values.rankDropThreshold) ||
        !Number.isInteger(values.rankDropThreshold)
      ) {
        return "Rank drop threshold must be a whole number.";
      }
      if (values.rankDropThreshold < 1 || values.rankDropThreshold > 50) {
        return "Rank drop threshold must be between 1 and 50 positions.";
      }
      return undefined;
    }

    case "webhookUrl": {
      const trimmed = values.webhookUrl.trim();
      if (!trimmed) {
        return undefined;
      }
      if (!isValidHttpUrl(trimmed)) {
        return "Webhook URL must start with http:// or https://.";
      }
      return undefined;
    }

    default:
      return undefined;
  }
}

const VALIDATED_FIELDS: SettingsField[] = [
  "workspaceName",
  "primaryDomain",
  "alertEmail",
  "maxKeywords",
  "competitorDomains",
  "rankDropThreshold",
  "webhookUrl",
];

export function validateSettingsForm(
  values: FlyRankSettings,
): SettingsValidationErrors {
  const errors: SettingsValidationErrors = {};
  for (const field of VALIDATED_FIELDS) {
    const error = validateField(field, values);
    if (error) {
      errors[field] = error;
    }
  }
  return errors;
}

export function sanitizeSettings(values: FlyRankSettings): FlyRankSettings {
  return {
    ...values,
    workspaceName: values.workspaceName.trim(),
    primaryDomain: normalizeDomain(values.primaryDomain),
    alertEmail: values.alertEmail.trim().toLowerCase(),
    competitorDomains: parseCompetitorDomains(values.competitorDomains).join(
      ", ",
    ),
    webhookUrl: values.webhookUrl.trim(),
  };
}
