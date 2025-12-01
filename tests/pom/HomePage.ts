import { Page, Locator } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly fromSelect: Locator;
  readonly toSelect: Locator;
  readonly findFlightsButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fromSelect = page.locator('select[name="fromPort"]');
    this.toSelect = page.locator('select[name="toPort"]');
    this.findFlightsButton = page.locator('input[type="submit"]');
  }

  async goto() {
    await this.page.goto("https://blazedemo.com/");
  }

  async getFromCities(): Promise<string[]> {
    const options = this.fromSelect.locator("option");
    const count = await options.count();
    const list: string[] = [];

    for (let i = 0; i < count; i++) {
      const value = await options.nth(i).innerText();
      list.push(value.trim());
    }

    return list;
  }

  async getToCities(): Promise<string[]> {
    const options = this.toSelect.locator("option");
    const count = await options.count();
    const list: string[] = [];

    for (let i = 0; i < count; i++) {
      const value = await options.nth(i).innerText();
      list.push(value.trim());
    }

    return list;
  }

  async selectDeparture(city: string) {
    await this.fromSelect.selectOption({ label: city });
  }

  async selectDestination(city: string) {
    await this.toSelect.selectOption({ label: city });
  }

  async clickFindFlights() {
    await this.findFlightsButton.click();
  }
}
