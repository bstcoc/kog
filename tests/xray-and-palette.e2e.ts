import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("Codebase X-Ray renders full-bleed City, Hotspots, district filter, and Command Palette via Floating Dock", async ({
  app,
  screen,
}) => {
  await app.open("/");

  await screen.getByRole("button", { name: /Codebase X-Ray/ }).tap();
  await expect(screen.getByLabel("Codebase X-Ray view")).toBeVisible();

  await screen.getByRole("button", { name: "hotspots" }).tap();
  await expect(screen.getByLabel("Hotspots")).toContainText("#1");
  await expect(screen.getByLabel("Hotspots")).toContainText("src/auth/session.ts");
  await expect(screen.getByLabel("Hotspots")).not.toContainText("README.md");

  await screen.getByRole("combobox", { name: "Filter by district" }).tap();
  await screen.getByRole("option", { name: "docs" }).tap();
  await expect(screen.getByRole("main")).toContainText("No Hotspots found");
  await expect(screen.getByRole("main")).not.toContainText("src/auth/session.ts");

  await screen.getByRole("combobox", { name: "Filter by district" }).tap();
  await screen.getByRole("option", { name: "src/auth" }).tap();
  await expect(screen.getByLabel("Hotspots")).toContainText("src/auth/session.ts");

  await screen.getByRole("button", { name: "Inspect in Review Radar" }).tap();
  await expect(screen.getByRole("heading", { name: "src/auth/session.ts" })).toBeVisible();

  await screen.getByLabel("Open command palette").tap();
  await expect(screen.getByRole("dialog", { name: "Command palette" })).toBeVisible();
  await screen.getByLabel("Command palette search").fill("format.ts");
  await screen
    .getByRole("dialog", { name: "Command palette" })
    .getByRole("button", { name: /src\/utils\/format\.ts/ })
    .tap();
  await expect(screen.getByRole("heading", { name: "src/utils/format.ts" })).toBeVisible();
});
