import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("Review Radar master-detail ranks risky changes, toggles Review State, and persists Review Notes", async ({
  app,
  screen,
}) => {
  await app.open("/");

  await expect(screen.getByRole("heading", { name: /to review/ })).toBeVisible();
  await screen.getByRole("button", { name: "Review changes" }).tap();
  await expect(screen.getByRole("heading", { name: "Review Radar" })).toBeVisible();
  await expect(screen.getByRole("main")).toContainText("session.ts");

  await screen.getByRole("button", { name: /session\.ts/ }).tap();
  await expect(screen.getByRole("heading", { name: "src/auth/session.ts" })).toBeVisible();
  await expect(screen.getByRole("main")).toContainText("Sensitive zone: auth");
  await expect(screen.getByRole("main")).toContainText("verifySession");

  const reviewBtn = screen.getByRole("button", { name: "Mark Reviewed" });
  await expect(reviewBtn).toBeVisible();
  await reviewBtn.tap();
  await expect(screen.getByRole("button", { name: "Reviewed" })).toBeVisible();

  await screen.getByRole("button", { name: "Note" }).tap();
  const noteInput = screen.getByLabel("New Review Note");
  await noteInput.fill("Add token expiration check before merging");
  await screen.getByRole("button", { name: "Add Note" }).tap();
  await expect(screen.getByRole("main")).toContainText(
    "Add token expiration check before merging",
  );

  await app.open("/");
  await screen.getByRole("button", { name: /Review Notes/ }).tap();
  await expect(screen.getByRole("heading", { name: "Review Notes" })).toBeVisible();
  await expect(screen.getByRole("main")).toContainText(
    "Add token expiration check before merging",
  );

  await screen.getByLabel("Delete note note-1").tap();
  await expect(screen.getByRole("main")).toContainText("No Review Notes yet");
});
