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

test("Review Radar reloads the open diff after a rescan and clears lines during a failed switch", async ({
  app,
  browser,
  screen,
}) => {
  let content = "beforeEdit";
  const pending = Promise.withResolvers<void>();
  let fail = true;
  await browser.route({ method: "GET", url: /\/api\/diff\?.*session\.ts/ }, (route) =>
    route.fulfill({
      json: { path: "src/auth/session.ts", diff: `@@ -0,0 +1 @@\n+${content}\n` },
    }),
  );
  await browser.route({ method: "GET", url: /\/api\/diff\?.*format\.ts/ }, async (route) => {
    await pending.promise;
    if (fail) return route.fulfill({ status: 500, json: { error: "Diff unavailable" } });
    return route.fulfill({ json: { path: "src/utils/format.ts", diff: "" } });
  });

  await app.open("/");
  await screen.getByRole("button", { name: "Review changes" }).tap();
  await screen.getByRole("button", { name: /session\.ts/ }).tap();
  const panel = screen.getByRole("region", { name: "File review" });
  await expect(panel).toContainText("beforeEdit");
  await screen.getByRole("button", { name: "Note" }).tap();
  await screen.getByLabel("New Review Note").fill("Draft preserved on rescan");
  content = "afterEdit";
  await screen.getByRole("button", { name: "Rescan repository" }).tap();
  await expect(panel).toContainText("afterEdit");
  await expect(screen.getByLabel("New Review Note")).toHaveValue(
    "Draft preserved on rescan",
  );
  await screen.getByRole("button", { name: "Cancel" }).tap();

  await screen.getByRole("button", { name: /format\.ts/ }).tap();
  try {
    await expect(panel).toContainText("Loading diff...");
    await expect(panel).not.toContainText("afterEdit");
    await expect(screen.getByLabel("Add Review Note on line 1")).not.toBeVisible();
  } finally {
    pending.resolve();
  }
  await expect(screen.getByRole("alert")).toContainText("Could not load the diff");
  await expect(panel).not.toContainText("No diff hunks");
  fail = false;
  await screen.getByRole("button", { name: "Retry" }).tap();
  await expect(panel).toContainText("No diff hunks");
});

test("Review Radar saves a draft on the file when its line disappears", async ({
  app,
  browser,
  screen,
}) => {
  let diff = "@@ -0,0 +1 @@\n+beforeEdit\n";
  await browser.route({ method: "GET", url: /\/api\/diff\?.*session\.ts/ }, (route) =>
    route.fulfill({ json: { path: "src/auth/session.ts", diff } }),
  );
  await app.open("/");
  await screen.getByRole("button", { name: "Review changes" }).tap();
  await screen.getByRole("button", { name: /session\.ts/ }).tap();
  await screen.getByLabel("Add Review Note on line 1").tap();
  const input = screen.getByLabel("New Review Note");
  await input.fill("Keep this draft");
  diff = "";
  await screen.getByRole("button", { name: "Rescan repository" }).tap();
  const panel = screen.getByRole("region", { name: "File review" });
  await expect(panel).toContainText("Line 1 is no longer in the diff");
  await expect(input).toHaveValue("Keep this draft");
  await screen.getByRole("button", { name: "Add Note" }).tap();
  await expect(panel).toContainText("Keep this draft");
  await expect(panel).toContainText("File · Review Note");
});
