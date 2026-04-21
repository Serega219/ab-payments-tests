import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;

  // Locators
  private readonly emailOptionButton: Locator;
  private readonly emailInput: Locator;
  private readonly nextButton: Locator;
  private readonly otpInputs: Locator[];
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly skipThisTimeButton: Locator;
  private readonly skipButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailOptionButton = page.getByText('Email', { exact: true });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.nextButton = page.getByRole('button', { name: 'Далее' });
    this.otpInputs = Array.from({ length: 6 }, (_, i) =>
      page.locator(`#input_${i}`)
    );
    this.passwordInput = page.getByRole('textbox', { name: 'Забыли? Пароль' });
    this.loginButton = page.getByRole('button', { name: 'Войти' });
    this.skipThisTimeButton = page.getByRole('button', { name: 'Пропустить в этот раз' });
    this.skipButton = page.getByRole('button', { name: 'Пропустить' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth');
  }

  async login(email: string, otp: string, password: string): Promise<void> {
    await this.emailOptionButton.click();
    await this.emailInput.fill(email);
    await this.nextButton.click();

    // Fill OTP code digit by digit
    for (let i = 0; i < otp.length; i++) {
      await this.otpInputs[i].fill(otp[i]);
    }

    await this.passwordInput.click();
    await this.passwordInput.fill(password);
    await this.loginButton.click();

    // Handle optional post-login modals
    await this.skipThisTimeButton.click({ timeout: 10_000 }).catch(() => {});
    await this.skipButton.click({ timeout: 10_000 }).catch(() => {});
  }
}