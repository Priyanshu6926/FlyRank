import { beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkspaceSettingsForm } from "./WorkspaceSettingsForm";
import { SETTINGS_STORAGE_KEY } from "@/lib/settings-schema";

describe("WorkspaceSettingsForm", () => {
  beforeEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("wires aria-invalid and aria-describedby and shows role=alert summary with focus on first error", async () => {
    const user = userEvent.setup();
    render(<WorkspaceSettingsForm />);

    const projectNameInput = screen.getByLabelText("Project Name");
    const primaryDomainInput = screen.getByLabelText("Primary Domain");

    expect(projectNameInput).toHaveAttribute("aria-invalid", "false");
    expect(projectNameInput).toHaveAttribute("aria-describedby", "projectName-help");

    await user.clear(projectNameInput);
    await user.type(projectNameInput, "A");
    await user.clear(primaryDomainInput);
    await user.type(primaryDomainInput, "localhost");

    await user.click(screen.getByRole("button", { name: "Save Settings" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Project Name:");
    expect(alert).toHaveTextContent("Primary Domain:");

    expect(projectNameInput).toHaveAttribute("aria-invalid", "true");
    expect(projectNameInput).toHaveAttribute(
      "aria-describedby",
      "projectName-error projectName-help",
    );
    expect(primaryDomainInput).toHaveAttribute("aria-invalid", "true");
    expect(document.activeElement).toBe(projectNameInput);
  });

  it("enforces conditional validation when email alerts are toggled", async () => {
    const user = userEvent.setup();
    render(<WorkspaceSettingsForm />);

    const toggle = screen.getByLabelText("Enable Email Alerts");
    const emailInput = screen.getByLabelText("Alert Email");
    const thresholdInput = screen.getByLabelText("Rank Drop Threshold");

    await user.click(toggle);
    await user.clear(thresholdInput);
    await user.click(screen.getByRole("button", { name: "Save Settings" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Alert Email:");
    expect(alert).toHaveTextContent("Rank Drop Threshold:");
    expect(emailInput).toHaveAttribute("aria-invalid", "true");
    expect(thresholdInput).toHaveAttribute("aria-invalid", "true");

    await user.type(emailInput, "seo@flyrank.com");
    await user.type(thresholdInput, "7");
    await user.click(screen.getByRole("button", { name: "Save Settings" }));

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Project settings saved successfully.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("tracks dirty state and restores saved/default values on Reset", async () => {
    const user = userEvent.setup();
    render(<WorkspaceSettingsForm />);

    const projectNameInput = screen.getByLabelText("Project Name");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();

    await user.clear(projectNameInput);
    await user.type(projectNameInput, "X");
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save Settings" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset" }));

    expect(projectNameInput).toHaveValue("FlyRank Main");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(projectNameInput).toHaveAttribute("aria-invalid", "false");
  });

  it("persists normalized settings to localStorage and restores on remount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<WorkspaceSettingsForm />);

    const projectNameInput = screen.getByLabelText("Project Name");
    const primaryDomainInput = screen.getByLabelText("Primary Domain");
    const competitorsInput = screen.getByLabelText("Competitor Domains");

    await user.clear(projectNameInput);
    await user.type(projectNameInput, "Growth Workspace");
    await user.clear(primaryDomainInput);
    await user.type(primaryDomainInput, "HTTPS://MyBrand.com/pricing");
    await user.type(competitorsInput, "https://RivalOne.com/seo, rivalone.com\nrivaltwo.io");

    await user.click(screen.getByRole("button", { name: "Save Settings" }));

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Project settings saved successfully.");

    const rawStored = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    expect(rawStored).not.toBeNull();
    const parsed = JSON.parse(rawStored as string) as Record<string, unknown>;
    expect(parsed.projectName).toBe("Growth Workspace");
    expect(parsed.primaryDomain).toBe("mybrand.com");
    expect(parsed.competitorDomains).toBe("rivalone.com, rivaltwo.io");

    unmount();
    render(<WorkspaceSettingsForm />);

    await waitFor(() => {
      expect(screen.getByLabelText("Project Name")).toHaveValue("Growth Workspace");
    });
    expect(screen.getByLabelText("Primary Domain")).toHaveValue("mybrand.com");
    expect(screen.getByLabelText("Competitor Domains")).toHaveValue(
      "rivalone.com, rivaltwo.io",
    );
  });
});
