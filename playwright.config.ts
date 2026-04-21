import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 1,
  timeout: 60_000,
  reporter: [['html', { open: 'never' }], ['list']],
  
  // Глобальные настройки для всех тестов
  use: {
    baseURL: 'https://app.stage.p.ab-payments.ru',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    
    // Критически важно: отключаем использование сохраненного состояния между тестами
    storageState: undefined,
    
    // Дополнительные опции для изоляции
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },
  
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        
        // Явно указываем, что каждый тест должен использовать новую сессию
        storageState: undefined,
        
        // Опционально: эмулируем чистое состояние браузера
        launchOptions: {
          // args: ['--disable-web-security'], // только если нужно для CORS
        },
      },
    },
  ],
  
  // Гарантируем, что тесты не влияют друг на друга
  workers: 1, // Запускаем по одному тесту для надежности
});