import { Page, Locator } from "@playwright/test";

export class ConfirmationPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private rowValue(label: string): Locator {
    return this.page
      .locator("table tr")
      .filter({ has: this.page.locator("td", { hasText: label }) })
      .locator("td")
      .nth(1);
  }

  async getStatus(): Promise<string> {
    const text = await this.rowValue("Status").innerText();
    return text.trim();
  }

  async getAmount(): Promise<number> {
    const text = await this.rowValue("Amount").innerText(); // e.g.: "555 USD"
    const match = text.match(/([\d.]+)/);

    if (!match) {
      throw new Error(`Could not parse amount from text: "${text}"`);
    }

    return parseFloat(match[1]);
  }
}
