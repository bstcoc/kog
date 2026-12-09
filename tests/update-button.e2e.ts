import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test("Update button stays hidden when KOG_NO_UPDATE_CHECK opts out of release checks", async ({
  app,
  screen,
}) => {
  await app.open("/");

  await expect(screen.getByRole("button", { name: "Rescan repository" })).toBeVisible();
  await expect(screen.getByRole("banner")).toContainText("Rescan");
  await expect(screen.getByRole("banner")).not.toContainText("Update");
  await expect(screen.getByRole("banner")).not.toContainText("Restart kog");
});
