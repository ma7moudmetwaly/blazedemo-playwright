import { Page, Locator } from "@playwright/test";

export class ReservePage {
  readonly page: Page;
  readonly flightRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.flightRows = page.locator("table.table tbody tr");
  }

  async chooseFlightBySequence(seq?: number) {
    const count = await this.flightRows.count();

    if (count === 0) {
      throw new Error("No flights available for the selected route.");
    }

    let index: number;

    if (seq === undefined) {
      index = Math.floor(Math.random() * count);
      console.log(`Random flight selected: ${index + 1}`);
    } else {
      if (seq <= 0 || seq > count) {
        throw new Error(
          `Invalid flightSeq (${seq}). Must be between 1 and ${count}.`
        );
      }
      index = seq - 1;
    }

    const row = this.flightRows.nth(index);
    const chooseBtn = row.locator('input[type="submit"]');

    await chooseBtn.waitFor();
    await chooseBtn.click();
  }
}
