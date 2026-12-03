import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  isValidDomain,
  isValidEmail,
  isValidHttpUrl,
  normalizeDomain,
  sanitizeSettings,
  validateField,
  validateSettingsForm,
} from "./settings-validation";

describe("settings-validation helpers", () => {
  it("normalizes domains by stripping protocol, www, path, and casing", () => {
    expect(normalizeDomain("  HTTPS://www.Acme.COM/pricing  ")).toBe("acme.com");
    expect(normalizeDomain("sub.example.co.uk")).toBe("sub.example.co.uk");
  });

  it("validates domains accurately", () => {
    expect(isValidDomain("flyrank.io")).toBe(true);
    expect(isValidDomain("https://www.blog.flyrank.io/posts")).toBe(true);
    expect(isValidDomain("localhost")).toBe(false);
    expect(isValidDomain("not a domain")).toBe(false);
    expect(isValidDomain("")).toBe(false);
  });

  it("validates emails accurately", () => {
    expect(isValidEmail("team@flyrank.io")).toBe(true);
    expect(isValidEmail("invalid-email")).toBe(false);
    expect(isValidEmail("user@domain")).toBe(false);
  });

  it("validates http/https URLs", () => {
    expect(isValidHttpUrl("https://hooks.slack.com/services/T00/B00/XX")).toBe(
      true,
    );
    expect(isValidHttpUrl("http://localhost:4000/webhook")).toBe(true);
    expect(isValidHttpUrl("ftp://example.com/hook")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);
  });
});

describe("validateSettingsForm", () => {
  it("returns no errors for DEFAULT_SETTINGS", () => {
    expect(validateSettingsForm(DEFAULT_SETTINGS)).toEqual({});
  });

  it("validates workspaceName length and requiredness", () => {
    expect(
      validateField("workspaceName", { ...DEFAULT_SETTINGS, workspaceName: "" }),
    ).toBe("Workspace name is required.");
    expect(
      validateField("workspaceName", {
        ...DEFAULT_SETTINGS,
        workspaceName: "A",
      }),
    ).toBe("Workspace name must be at least 2 characters.");
    expect(
      validateField("workspaceName", {
        ...DEFAULT_SETTINGS,
        workspaceName: "x".repeat(61),
      }),
    ).toBe("Workspace name must be 60 characters or fewer.");
  });

  it("validates primaryDomain and alertEmail", () => {
    const errors = validateSettingsForm({
      ...DEFAULT_SETTINGS,
      primaryDomain: "bad_domain",
      alertEmail: "bad-email",
    });
    expect(errors.primaryDomain).toBe("Enter a valid domain (e.g., acme.com).");
    expect(errors.alertEmail).toBe("Enter a valid email address.");
  });

  it("validates maxKeywords range and integer requirement", () => {
    expect(
      validateField("maxKeywords", { ...DEFAULT_SETTINGS, maxKeywords: 5 }),
    ).toBe("Max keywords must be between 10 and 50,000.");
    expect(
      validateField("maxKeywords", { ...DEFAULT_SETTINGS, maxKeywords: 12.5 }),
    ).toBe("Max keywords must be a whole number.");
  });

  it("validates competitorDomains for count, format, duplicates, and primary overlap", () => {
    expect(
      validateField("competitorDomains", {
        ...DEFAULT_SETTINGS,
        competitorDomains: "a.com, b.com, c.com, d.com, e.com, f.com",
      }),
    ).toBe("You can track up to 5 competitor domains.");

    expect(
      validateField("competitorDomains", {
        ...DEFAULT_SETTINGS,
        primaryDomain: "acme.com",
        competitorDomains: "other.com, https://www.acme.com",
      }),
    ).toBe("Competitor domains cannot include your primary domain.");

    expect(
      validateField("competitorDomains", {
        ...DEFAULT_SETTINGS,
        competitorDomains: "rival.com, www.rival.com",
      }),
    ).toBe('Duplicate competitor domain: "rival.com".');

    expect(
      validateField("competitorDomains", {
        ...DEFAULT_SETTINGS,
        competitorDomains: "invalid_domain",
      }),
    ).toBe('Invalid competitor domain: "invalid_domain".');
  });

  it("skips rankDropThreshold validation when rank drop alerts are disabled", () => {
    expect(
      validateField("rankDropThreshold", {
        ...DEFAULT_SETTINGS,
        enableRankDropAlerts: false,
        rankDropThreshold: 0,
      }),
    ).toBeUndefined();

    expect(
      validateField("rankDropThreshold", {
        ...DEFAULT_SETTINGS,
        enableRankDropAlerts: true,
        rankDropThreshold: 0,
      }),
    ).toBe("Rank drop threshold must be between 1 and 50 positions.");
  });

  it("validates optional webhookUrl", () => {
    expect(
      validateField("webhookUrl", { ...DEFAULT_SETTINGS, webhookUrl: "" }),
    ).toBeUndefined();
    expect(
      validateField("webhookUrl", {
        ...DEFAULT_SETTINGS,
        webhookUrl: "javascript:alert(1)",
      }),
    ).toBe("Webhook URL must start with http:// or https://.");
  });

  it("sanitizes fields before persistence", () => {
    const sanitized = sanitizeSettings({
      ...DEFAULT_SETTINGS,
      workspaceName: "  Acme SEO  ",
      primaryDomain: "HTTPS://www.Acme.com/",
      alertEmail: "  SEO@Acme.COM ",
      competitorDomains: " https://rival1.com, www.rival2.io ",
      webhookUrl: "  https://hooks.example.com/123  ",
    });

    expect(sanitized.workspaceName).toBe("Acme SEO");
    expect(sanitized.primaryDomain).toBe("acme.com");
    expect(sanitized.alertEmail).toBe("seo@acme.com");
    expect(sanitized.competitorDomains).toBe("rival1.com, rival2.io");
    expect(sanitized.webhookUrl).toBe("https://hooks.example.com/123");
  });
});
