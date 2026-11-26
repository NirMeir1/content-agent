import { test, expect } from "@playwright/test";
test("blank onboarding, planning, explicit drafting and revisions work without a key", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "הגדר את העסק שלי", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "העסק שלי", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "1. מכירים את העסק" }).click();
  await page
    .getByLabel("שם העסק", { exact: true })
    .fill("סטודיו פיילוט " + testInfo.project.name);
  await page.getByLabel("תחום העיסוק", { exact: true }).fill("מאפייה");
  await page
    .getByLabel("שירותים והצעות", { exact: true })
    .fill("עוגות חתונה בהתאמה אישית");
  await page.getByRole("button", { name: "שמירה והמשך" }).click();
  await page
    .getByLabel("למי התוכן מיועד?", { exact: true })
    .fill("זוגות לפני חתונה");
  await page
    .getByLabel("מה מעסיק את הקהל?", { exact: true })
    .fill("בחירת עיצוב לעוגת חתונה");
  await page
    .getByLabel("מה תרצי לקדם?", { exact: true })
    .fill("פניות להזמנת עוגות חתונה");
  await page.getByRole("button", { name: "שמירת פרטים", exact: true }).click();
  await expect(page.getByText("השינויים נשמרו", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "תוכנית התוכן", exact: true }).click();
  await page
    .getByLabel("חודש התוכנית")
    .fill(testInfo.project.name === "desktop" ? "2027-03" : "2027-04");
  await page
    .getByRole("button", { name: "בנה לי תוכנית תוכן", exact: true })
    .click();
  await expect(
    page.getByText("דוגמת הדגמה — לא נוצרה באמצעות AI", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".idea-card")).toHaveCount(8);
  await expect(page.locator(".idea-card").first()).toContainText("עוגות חתונה");
  expect(await page.locator(".calendar").innerText()).not.toMatch(
    /משימה אחת|עצמאיות|תכנון שבוע/,
  );
  // A second plan for the same month must not mix old ideas into the current calendar.
  await page
    .getByRole("button", { name: "בנה לי תוכנית תוכן", exact: true })
    .click();
  await expect(page.locator(".idea-card")).toHaveCount(8);
  await expect(page.getByLabel("תוכנית להצגה")).toHaveValue("latest");
  await page.getByLabel("תוכנית להצגה").selectOption("all");
  await expect(page.locator(".idea-card")).toHaveCount(16);
  await page.getByLabel("תוכנית להצגה").selectOption("latest");
  await expect(
    page.getByRole("heading", { name: "הכיוון לחודש הזה" }),
  ).toBeVisible();
  await page.screenshot({
    path: `output/qa/${testInfo.project.name}-plan.png`,
    fullPage: true,
  });
  const idea = page.locator(".idea-card").first();
  await idea.getByRole("button", { name: "אישור רעיון", exact: true }).click();
  const createDraft = idea.getByRole("button", {
    name: "יצירת טיוטה",
    exact: true,
  });
  await expect(createDraft).toBeEnabled();
  const connectionError = "לא ניתן להתחבר לשירות היצירה";
  const failureReady = Promise.withResolvers<void>();
  await page.route(
    "**/api/workspace",
    async (route) => {
      await failureReady.promise;
      await route.fulfill({ status: 400, json: { error: connectionError } });
    },
    { times: 1 },
  );
  try {
    await createDraft.click();
    await expect(
      idea.getByRole("button", { name: "יוצרים טיוטה…", exact: true }),
    ).toBeDisabled();
  } finally {
    failureReady.resolve();
  }
  await expect(
    page.getByRole("alert").filter({ hasText: connectionError }),
  ).toBeInViewport();
  await expect(createDraft).toBeEnabled();
  await createDraft.click();
  await expect(
    page.getByRole("heading", { name: "סטודיו לטיוטה", exact: true }),
  ).toBeVisible();
  const initial = await page
    .getByLabel("כיתוב הפוסט", { exact: true })
    .inputValue();
  expect(initial).toContain("עוגות חתונה בהתאמה אישית");
  expect(initial).not.toMatch(/תכנון שבוע|משימה אחת|עצמאיות/);
  await page.getByRole("button", { name: "קצר יותר", exact: true }).click();
  await expect(
    page.getByLabel("צפייה בגרסה קודמת").locator("option"),
  ).toHaveCount(3);
  expect(
    (await page.getByLabel("כיתוב הפוסט", { exact: true }).inputValue()).length,
  ).toBeLessThanOrEqual(initial.length);
  await expect(
    page.getByText("דוגמת הדגמה — לא נוצרה באמצעות AI", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "העסק שלי", exact: true }).click();
  await expect(
    page.getByText("מקור: קצר יותר", { exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "החלפת סביבת עבודה", exact: true })
    .click();
  await page
    .getByRole("button", { name: "נסה עם עסק לדוגמה", exact: true })
    .click();
  await page
    .getByRole("button", { name: "טיוטות ואישורים", exact: true })
    .click();
  expect(await page.locator(".draft-row").count()).toBeGreaterThanOrEqual(4);
});
