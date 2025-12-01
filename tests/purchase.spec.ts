/**
 * Technical Assessment - Playwright E2E Automation (Purchase Flight)
 *
 * Assumptions:
 * 1. Valid departure and destination cities are ONLY those displayed in the BlazeDemo dropdown lists.
 * 2. If deptCity, desCity, or flightSeq are not provided, the function chooses a random valid value.
 * 3. Departure and destination cities must be different.
 * 4. flightSeq is 1-based and must be >= 1.
 * 5. "New York" is NOT a valid departure city, therefore Scenario 5 uses Boston → Rome.
 * 6. Random user data is generated fresh for each purchase to simulate unique customers.
 * 7. After purchase, Status must be "PendingCapture" and Amount must be > 100.
 * 8. Any validation error halts execution and logs the failure reason.
 */



import { test, expect, Page } from "@playwright/test";
import { HomePage } from "./pom/HomePage";
import { ReservePage } from "./pom/ReservePage";
import { PurchasePage } from "./pom/PurchasePage";
import { ConfirmationPage } from "./pom/ConfirmationPage";
import { generateRandomUser } from "./helpers";

// Core function: purchaseEndToEnd
// ---------------------------------------------
// Parameters:
//   deptCity?: string  -> Departure city (optional)
//   desCity?: string   -> Destination city (optional)
//   flightSeq?: number -> Flight sequence (1-based, optional)
//
// Behaviour:
// - If a parameter is not provided, a random valid value is chosen.
// - Inputs are validated (cities must be valid & different, flightSeq >= 1).
// - It selects a flight, fills the form with random user data,
//   completes purchase, and validates:
//     * Status == "PendingCapture"
//     * Amount > 100
// - If any validation fails, it throws an Error (which appears in test logs).
async function purchaseEndToEnd(
  page: Page,
  deptCity?: string,
  desCity?: string,
  flightSeq?: number
) {
  const home = new HomePage(page);
  const reserve = new ReservePage(page);
  const purchase = new PurchasePage(page);
  const confirmation = new ConfirmationPage(page);

  console.log("=== purchaseEndToEnd START ===");
  console.log("Input params:", { deptCity, desCity, flightSeq });

  // 1. Navigate to home page
  await home.goto();

  // 2. Fetch available cities from dropdowns
  const fromCities = await home.getFromCities();
  const toCities = await home.getToCities();

  console.log("Available FROM cities:", fromCities);
  console.log("Available TO cities:", toCities);

  let resolvedDept = deptCity;
  let resolvedDest = desCity;

  // ---- Handle random selections if no input provided ----
  if (!resolvedDept) {
    const idx = Math.floor(Math.random() * fromCities.length);
    resolvedDept = fromCities[idx];
    console.log(`Random deptCity selected: ${resolvedDept}`);
  }

  if (!resolvedDest) {
    const idx = Math.floor(Math.random() * toCities.length);
    resolvedDest = toCities[idx];
    console.log(`Random desCity selected: ${resolvedDest}`);
  }

  // ---- Input sanitization & validation ----
  // 1) Cities must exist in dropdowns
  if (!fromCities.includes(resolvedDept)) {
    throw new Error(`Invalid departure city: ${resolvedDept}`);
  }

  if (!toCities.includes(resolvedDest)) {
    throw new Error(`Invalid destination city: ${resolvedDest}`);
  }

  // 2) Departure and destination cannot be same
  if (resolvedDept === resolvedDest) {
    throw new Error(
      `Departure and destination must be different (got "${resolvedDept}").`
    );
  }

  // 3) flightSeq, if provided, must be >= 1
  if (flightSeq !== undefined && flightSeq <= 0) {
    throw new Error(
      `Invalid flightSeq: ${flightSeq}. Must be >= 1 when provided.`
    );
  }

  console.log("Resolved route:", {
    departure: resolvedDept,
    destination: resolvedDest,
  });

  // 3. Select route and search for flights
  await home.selectDeparture(resolvedDept);
  await home.selectDestination(resolvedDest);
  await home.clickFindFlights();

  // 4. Choose flight by sequence (or random if undefined)
  await reserve.chooseFlightBySequence(flightSeq);

  // 5. Fill purchase form with random user data and submit
  const userData = generateRandomUser();
  console.log("Generated user data:", userData);

  await purchase.fillForm(userData);
  await purchase.submit();

  // 6. Validate confirmation page
  const statusText = await confirmation.getStatus();
  console.log("Confirmation Status:", statusText);

  if (statusText !== "PendingCapture") {
    throw new Error(
      `Expected Status to be "PendingCapture" but got "${statusText}"`
    );
  }

  const amount = await confirmation.getAmount();
  console.log("Confirmation Amount:", amount);

  if (amount <= 100) {
    throw new Error(
      `Expected Amount to be greater than 100, but got ${amount}`
    );
  }

  // Extra Playwright assertions (per requirements)
  await test.step("Assert Status is PendingCapture", async () => {
    expect(statusText).toBe("PendingCapture");
  });

  await test.step("Assert Amount > 100", async () => {
    expect(amount).toBeGreaterThan(100);
  });

  console.log("=== purchaseEndToEnd END (SUCCESS) ===");
}

// =============================================
// Test Scenarios
// =============================================

test.describe("Purchase Flight - End to End", () => {
  // 1️⃣ Scenario 1: Boston, Berlin, 2
  test("Scenario 1: Boston, Berlin, 2", async ({ page }) => {
    await purchaseEndToEnd(page, "Boston", "Berlin", 2);
  });

  // 2️⃣ Scenario 2: No inputs (all parameters random)
  test("Scenario 2: All parameters random", async ({ page }) => {
    await purchaseEndToEnd(page);
  });

    // 3️⃣ Scenario 3: Boston, Boston, 1 (invalid: same cities)
  // Expect: validation should fail and throw an error.
  test("Scenario 3: Boston, Boston, 1 (invalid - same cities)", async ({ page }) => {
    let errorCaught = false;

    try {
      await purchaseEndToEnd(page, "Boston", "Boston", 1);
    } catch (err: any) {
      errorCaught = true;
      const msg = err?.message || "";
      console.log("Expected validation error:", msg);
      // Allow any of these phrases depending on which validation triggers first
      expect(
        msg.includes("must be different") ||
        msg.includes("Invalid departure city") ||
        msg.includes("Invalid destination city")
      ).toBeTruthy();
    }

    expect(errorCaught).toBeTruthy();
  });


  // 4️⃣ Scenario 4: Paris, Berlin, 0 (invalid: flightSeq <= 0)
  test("Scenario 4: Paris, Berlin, 0 (invalid flightSeq)", async ({ page }) => {
    let errorCaught = false;

    try {
      await purchaseEndToEnd(page, "Paris", "Berlin", 0);
    } catch (err: any) {
      errorCaught = true;
      console.log("Expected validation error:", err.message);
      expect(err.message).toContain("Invalid flightSeq");
    }

    expect(errorCaught).toBeTruthy();
  });

    // 5️⃣ Scenario 5: Custom input of our choice
  // Use a valid route: Boston -> Rome, flight 1
  test("Scenario 5: Boston, Rome, 1", async ({ page }) => {
    await purchaseEndToEnd(page, "Boston", "Rome", 1);
  });

});
