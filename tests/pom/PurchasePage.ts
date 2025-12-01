import { Page } from "@playwright/test";

interface UserData {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  cardType: string;
  cardNumber: string;
  cardMonth: string;
  cardYear: string;
  nameOnCard: string;
}

export class PurchasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async fillForm(user: UserData) {
    await this.page.locator("#inputName").fill(user.name);
    await this.page.locator("#address").fill(user.address);
    await this.page.locator("#city").fill(user.city);
    await this.page.locator("#state").fill(user.state);
    await this.page.locator("#zipCode").fill(user.zipCode);
    await this.page.locator("#cardType").selectOption({ label: user.cardType });
    await this.page.locator("#creditCardNumber").fill(user.cardNumber);
    await this.page.locator("#creditCardMonth").fill(user.cardMonth);
    await this.page.locator("#creditCardYear").fill(user.cardYear);
    await this.page.locator("#nameOnCard").fill(user.nameOnCard);
  }

  async submit() {
    await this.page.locator('input[value="Purchase Flight"]').click();
  }
}
