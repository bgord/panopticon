import { expect, test } from "@playwright/test";

test.describe("Login - errors", () => {
  for (const { status, message } of [
    { status: 401, message: "Invalid email or password" },
    { status: 500, message: "Something went wrong" },
  ]) {
    test(`shows the error for ${status}`, async ({ page }) => {
      await page.route("**/api/auth/sign-in/email", (route) => route.fulfill({ status }));
      await page.goto("/public/login.html");

      await page.getByLabel("Email").fill("reader@example.com");
      await page.getByLabel("Password").fill("password");
      await page.getByRole("button", { name: "Sign in" }).click();

      await expect(page.getByText(message, { exact: true })).toBeVisible();
    });
  }
});
