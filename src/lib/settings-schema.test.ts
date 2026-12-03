import { describe, expect, it } from "vitest";
import {
  DEFAULT_WORKSPACE_SETTINGS,
  isValidPublicDomain,
  normalizeDomain,
  parseCompetitorDomains,
  workspaceSettingsSchema,
} from "./settings-schema";

describe("normalizeDomain", () => {
  it("strips protocol, trailing paths, query/hash, and lowercases", () => {
    expect(normalizeDomain("HTTPS://MySite.com/blog")).toBe("mysite.com");
    expect(normalizeDomain("  http://Sub.Example.ORG/a/b?x=1#top  ")).toBe("sub.example.org");
    expect(normalizeDomain("example.com.")).toBe("example.com");
  });
});

describe("isValidPublicDomain", () => {
  it("accepts valid public domains", () => {
    expect(isValidPublicDomain("mysite.com")).toBe(true);
    expect(isValidPublicDomain("app.flyrank.co.uk")).toBe(true);
  });

  it("rejects empty, spaces, localhost, IPv4, and missing TLDs", () => {
    expect(isValidPublicDomain("")).toBe(false);
    expect(isValidPublicDomain("my site.com")).toBe(false);
    expect(isValidPublicDomain("localhost")).toBe(false);
    expect(isValidPublicDomain("dev.localhost")).toBe(false);
    expect(isValidPublicDomain("127.0.0.1")).toBe(false);
    expect(isValidPublicDomain("192.168.0.1")).toBe(false);
    expect(isValidPublicDomain("mysite")).toBe(false);
    expect(isValidPublicDomain("site.123")).toBe(false);
  });
});

describe("parseCompetitorDomains", () => {
  it("splits comma/newline lists, normalizes, and deduplicates", () => {
    const raw = "https://Alpha.com/pricing, beta.io\nHTTP://alpha.com\n\n  gamma.org/blog  ";
    expect(parseCompetitorDomains(raw)).toEqual(["alpha.com", "beta.io", "gamma.org"]);
  });
});

describe("workspaceSettingsSchema", () => {
  it("normalizes primaryDomain on parse", () => {
    const result = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      primaryDomain: "HTTPS://MySite.com/blog",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.primaryDomain).toBe("mysite.com");
    }
  });

  it("trims projectName and enforces 2-60 char bounds", () => {
    const tooShort = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      projectName: " A ",
    });
    expect(tooShort.success).toBe(false);

    const tooLong = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      projectName: "a".repeat(61),
    });
    expect(tooLong.success).toBe(false);
  });

  it("rejects competitor domains matching primaryDomain", () => {
    const result = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      primaryDomain: "https://mysite.com/home",
      competitorDomains: "other.com, HTTPS://MYSITE.COM/blog",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const competitorError = result.error.issues.find(
        (issue) => issue.path[0] === "competitorDomains",
      );
      expect(competitorError?.message).toBe(
        "Competitor domains cannot include your primary domain",
      );
    }
  });

  it("enforces max 5 unique competitor domains after deduplication", () => {
    const deduplicatedFive = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      competitorDomains: "a.com, b.com, c.com, d.com, e.com, https://A.COM/docs",
    });
    expect(deduplicatedFive.success).toBe(true);

    const sixUnique = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      competitorDomains: "a.com, b.com, c.com, d.com, e.com, f.com",
    });
    expect(sixUnique.success).toBe(false);
  });

  it("validates alertEmail and rankDropThreshold only when emailAlertsEnabled is true", () => {
    const disabled = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      emailAlertsEnabled: false,
      alertEmail: "",
      rankDropThreshold: undefined,
    });
    expect(disabled.success).toBe(true);

    const enabledMissing = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      emailAlertsEnabled: true,
      alertEmail: "not-an-email",
      rankDropThreshold: 0,
    });
    expect(enabledMissing.success).toBe(false);
    if (!enabledMissing.success) {
      const paths = enabledMissing.error.issues.map((issue) => issue.path[0]);
      expect(paths).toContain("alertEmail");
      expect(paths).toContain("rankDropThreshold");
    }

    const enabledFloat = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      emailAlertsEnabled: true,
      alertEmail: "alerts@flyrank.com",
      rankDropThreshold: 3.5,
    });
    expect(enabledFloat.success).toBe(false);

    const enabledValid = workspaceSettingsSchema.safeParse({
      ...DEFAULT_WORKSPACE_SETTINGS,
      emailAlertsEnabled: true,
      alertEmail: "alerts@flyrank.com",
      rankDropThreshold: 10,
    });
    expect(enabledValid.success).toBe(true);
  });
});
