import { test, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CreateTransactionPage } from '../pages/CreateTransactionPage';

const EMAIL = 'autoCandidate01@ab-payments.ru';
const OTP = '000000';
const PASSWORD = 'Candidatepass123!';
const CALCULATE_API = 'https://abp-api.stage.p.ab-payments.ru/v1/payment/calculate/amount';

async function loginAndOpen(page: Page): Promise<CreateTransactionPage> {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(EMAIL, OTP, PASSWORD);
  return new CreateTransactionPage(page);
}

test.describe('Create Transaction', () => {

  test('should show minimum amount error and disable Continue when receive amount is too low',
    async ({ page }) => {
      const txPage = await loginAndOpen(page);
      await txPage.selectReceiveCurrency('CNY');
      await txPage.fillReceiveAmount('1000');
      await expect(txPage.amountErrorHint).toBeVisible();
      await expect(txPage.amountErrorHint).toHaveText('Сумма должна быть не менее 751 100 RUB');
      await expect(txPage.continueButton).toBeDisabled();
    }
  );

  test('should show conversion rate, fee and total matching API response for 20 000 CNY',
    async ({ page }) => {
      const txPage = await loginAndOpen(page);
      await txPage.selectReceiveCurrency('CNY');

      const responsePromise = page.waitForResponse(
        (res) => res.url().includes(CALCULATE_API) && res.status() === 200
      );

      await txPage.fillReceiveAmount('20000');
      const apiResponse = await responsePromise;
      const json = await apiResponse.json();
      const payload = json.payload;

      const expectedRate = payload.revertRate;
      const expectedFee = payload.feeAmount;
      const expectedTotal = payload.totalAmountSend;

      const rateText = await txPage.getConversionRateText();
      const feeText = await txPage.getFeeText();
      const totalText = await txPage.getTotalText();

      expect(rateText).toContain(String(expectedRate));
      expect(feeText.replace(/\s/g, '')).toContain(String(expectedFee));
      expect(totalText.replace(/\s/g, '')).toContain(String(expectedTotal));
      await expect(txPage.continueButton).toBeEnabled();
    }
  );
});