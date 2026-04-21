import { type Page, type Locator } from '@playwright/test';

export class CreateTransactionPage {
  readonly page: Page;
  private readonly sendTab: Locator;
  private readonly receiveAmountInput: Locator;
  readonly amountErrorHint: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sendTab = page.getByRole('button', { name: 'Отправить' });
    this.receiveAmountInput = page.locator('.el-input.input-select__input input').last();
    this.amountErrorHint = page.locator('.hint-message.hint-message--error');
    this.continueButton = page.getByRole('button', { name: 'Продолжить' });
  }

  async selectSendDirection(): Promise<void> {
    await this.sendTab.click();
  }

  async selectReceiveCurrency(currency: string): Promise<void> {
    const dropdown = this.page.locator('.el-select__wrapper.el-tooltip__trigger').last();
    await dropdown.click();
    await this.page.locator('.el-select-dropdown__item').filter({ hasText: currency }).first().click();
  }

  async fillReceiveAmount(amount: string): Promise<void> {
    await this.receiveAmountInput.click();
    await this.receiveAmountInput.fill(amount);
    await this.receiveAmountInput.press('Tab');
  }

  async getConversionRateText(): Promise<string> {
    const element = this.page.locator('.conversion-rate');
    await element.waitFor({ state: 'visible', timeout: 10000 });
    return (await element.textContent()) ?? '';
  }

  async getFeeText(): Promise<string> {
    const element = this.page.locator('.conversion-fee');
    await element.waitFor({ state: 'visible', timeout: 10000 });
    return (await element.textContent()) ?? '';
  }

  async getTotalText(): Promise<string> {
    const element = this.page.locator('.total-amount');
    await element.waitFor({ state: 'visible', timeout: 10000 });
    return (await element.textContent()) ?? '';
  }
}