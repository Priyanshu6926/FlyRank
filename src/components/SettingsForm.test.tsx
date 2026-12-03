import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SettingsForm } from "./SettingsForm";
import { DEFAULT_SETTINGS } from "@/lib/settings-validation";

describe("SettingsForm", () => {
  it("renders all form sections with default values", () => {
    render(<SettingsForm />);

    expect(
      screen.getByRole("heading", { name: /Workspace & Domain Profile/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Rank Tracking & Competitors/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /AI Insights & Alerting/i }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Workspace Name/i)).toHaveValue(
      DEFAULT_SETTINGS.workspaceName,
    );
    expect(screen.getByLabelText(/Primary Domain/i)).toHaveValue(
      DEFAULT_SETTINGS.primaryDomain,
    );
    expect(screen.getByLabelText(/Alert Email/i)).toHaveValue(
      DEFAULT_SETTINGS.alertEmail,
    );
  });

  it("shows validation errors on blur and clears them when fixed", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);

    const emailInput = screen.getByLabelText(/Alert Email/i);
    await user.clear(emailInput);
    await user.type(emailInput, "not-an-email");
    await user.tab();

    expect(
      screen.getByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(emailInput).toHaveAttribute("aria-invalid", "true");

    await user.clear(emailInput);
    await user.type(emailInput, "valid@flyrank.io");

    expect(
      screen.queryByText("Enter a valid email address."),
    ).not.toBeInTheDocument();
    expect(emailInput).toHaveAttribute("aria-invalid", "false");
  });

  it("prevents submission when invalid and displays summary alert", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SettingsForm onSave={onSave} />);

    const workspaceInput = screen.getByLabelText(/Workspace Name/i);
    await user.clear(workspaceInput);

    const quotaInput = screen.getByLabelText(/Max Keywords Quota/i);
    await user.clear(quotaInput);
    await user.type(quotaInput, "3");

    await user.click(screen.getByRole("button", { name: /Save Settings/i }));

    expect(onSave).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "Please fix the highlighted validation errors before saving.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Workspace name is required.")).toBeInTheDocument();
    expect(
      screen.getByText("Max keywords must be between 10 and 50,000."),
    ).toBeInTheDocument();
  });

  it("sanitizes and submits valid settings", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<SettingsForm onSave={onSave} />);

    const domainInput = screen.getByLabelText(/Primary Domain/i);
    await user.clear(domainInput);
    await user.type(domainInput, "https://www.FlyRank.io/dashboard");

    const competitorsInput = screen.getByLabelText(/Competitor Domains/i);
    await user.type(competitorsInput, "ahrefs.com, semrush.com");

    await user.click(screen.getByRole("button", { name: /Save Settings/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        primaryDomain: "flyrank.io",
        competitorDomains: "ahrefs.com, semrush.com",
      }),
    );
    expect(
      screen.getByText("Settings saved successfully."),
    ).toBeInTheDocument();
  });

  it("hides conditional fields when toggles are unchecked and resets to defaults", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);

    const alertsCheckbox = screen.getByLabelText(/Rank Drop Alerts/i);
    expect(screen.getByLabelText(/Drop Threshold/i)).toBeInTheDocument();

    await user.click(alertsCheckbox);
    expect(screen.queryByLabelText(/Drop Threshold/i)).not.toBeInTheDocument();

    const workspaceInput = screen.getByLabelText(/Workspace Name/i);
    await user.clear(workspaceInput);
    await user.type(workspaceInput, "Custom Name");

    await user.click(
      screen.getByRole("button", { name: /Reset to Defaults/i }),
    );

    expect(workspaceInput).toHaveValue(DEFAULT_SETTINGS.workspaceName);
    expect(screen.getByLabelText(/Drop Threshold/i)).toBeInTheDocument();
  });
});
