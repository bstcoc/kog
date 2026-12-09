import { test } from "@e2e-dev/web";
import type { Browser } from "@e2e-dev/web";
import { expect } from "e2e";

const CLICK_HEADER_UPDATE_TWICE = `(() => {
  const button = [...document.querySelectorAll("header button")].find((b) =>
    (b.getAttribute("aria-label") ?? "").includes("v9.9.9"),
  );
  button?.click();
  button?.click();
  return Boolean(button);
})()`;

const CLICK_HEADER_RESTART_TWICE = `(() => {
  const button = [...document.querySelectorAll("header button")].find((b) =>
    (b.getAttribute("aria-label") ?? "").includes("restart KOG") ||
    (b.getAttribute("aria-label") ?? "").includes("Restarting KOG"),
  );
  button?.click();
  button?.click();
  return Boolean(button);
})()`;

type MockStatus = "available" | "installing" | "installed" | "restarting" | "error";

type UpdateMock = {
  status: MockStatus;
  installRequests: number;
  restartRequests: number;
  installOutcome: "installed" | "error";
};

function updateBody(status: MockStatus) {
  return {
    status,
    current_version: "0.2.0",
    latest_version: "9.9.9",
    release_url: "https://github.com/bstcoc/kog/releases/tag/v9.9.9",
    message:
      status === "error"
        ? "checksum mismatch"
        : status === "installed"
          ? "Updated to v9.9.9 — click to restart KOG"
          : status === "restarting"
            ? "Restarting KOG…"
            : null,
  };
}

async function mockUpdateApi(browser: Browser, mock: UpdateMock): Promise<void> {
  await browser.route({ method: "GET", url: /\/api\/update$/ }, (route) =>
    route.fulfill({ json: updateBody(mock.status) }),
  );
  await browser.route({ method: "POST", url: /\/api\/update\/install$/ }, (route) => {
    mock.installRequests += 1;
    mock.status = "installing";
    return route.fulfill({ status: 202, json: updateBody("installing") });
  });
  await browser.route({ method: "POST", url: /\/api\/update\/restart$/ }, (route) => {
    mock.restartRequests += 1;
    mock.status = "restarting";
    return route.fulfill({ status: 202, json: updateBody("restarting") });
  });
}

test("Update button stays hidden when KOG_NO_UPDATE_CHECK opts out of release checks", async ({
  app,
  screen,
}) => {
  await app.open("/");

  await expect(screen.getByRole("button", { name: "Rescan repository" })).toBeVisible();
  await expect(screen.getByRole("banner")).not.toContainText("Update");
  await expect(screen.getByRole("banner")).not.toContainText("Restart KOG");
});

test("Update button walks available, installing, installed, and restarting, ignoring repeated clicks", async ({
  app,
  browser,
  screen,
}) => {
  const mock: UpdateMock = {
    status: "available",
    installRequests: 0,
    restartRequests: 0,
    installOutcome: "installed",
  };
  await mockUpdateApi(browser, mock);
  await app.open("/");

  await expect(screen.getByRole("button", { name: /KOG v9\.9\.9 is available/ })).toBeVisible();
  await browser.evaluate(CLICK_HEADER_UPDATE_TWICE);

  const installing = screen.getByRole("button", { name: /Downloading and verifying KOG v9\.9\.9/ });
  await expect(installing).toBeVisible();
  await expect(installing).toHaveAttribute("aria-disabled", "true");
  await browser.evaluate(CLICK_HEADER_UPDATE_TWICE);
  expect(mock.installRequests).toBe(1);

  mock.status = mock.installOutcome;
  const restart = screen.getByRole("button", { name: /click to restart KOG/ });
  await expect(restart).toBeVisible();
  await expect(restart).toHaveAttribute("aria-disabled", "false");
  await expect(screen.getByRole("banner")).toContainText("Restart KOG");
  expect(mock.installRequests).toBe(1);

  await browser.evaluate(CLICK_HEADER_RESTART_TWICE);
  const restarting = screen.getByRole("button", { name: /Restarting KOG/ });
  await expect(restarting).toBeVisible();
  await expect(restarting).toHaveAttribute("aria-disabled", "true");
  await expect(screen.getByRole("banner")).toContainText("Restarting…");
  await browser.evaluate(CLICK_HEADER_RESTART_TWICE);
  expect(mock.restartRequests).toBe(1);
});

test("Update button offers a retry after a failed install", async ({ app, browser, screen }) => {
  const mock: UpdateMock = {
    status: "error",
    installRequests: 0,
    restartRequests: 0,
    installOutcome: "installed",
  };
  await mockUpdateApi(browser, mock);
  await app.open("/");

  const retry = screen.getByRole("button", { name: /failed: checksum mismatch/ });
  await expect(retry).toBeVisible();
  await expect(screen.getByRole("banner")).toContainText("Retry update");
  await retry.tap();
  await expect(screen.getByRole("banner")).toContainText("Updating…");

  mock.status = mock.installOutcome;
  await expect(screen.getByRole("banner")).toContainText("Restart KOG");
  expect(mock.installRequests).toBe(1);
});
