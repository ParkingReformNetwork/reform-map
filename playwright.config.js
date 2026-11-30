import { defineConfig } from "@playwright/test";

// We set this env var so our scripts can avoid running their `main`
// functions during testing.
process.env.NODE_ENV = "test";

// Note that we may run tests by using Parcel (development) vs running on the `dist` folder.
const port = process.env.PORT || 1234;
const webServerCommand = port === 1234 ? "start" : "serve-dist";

const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  use: {
    baseURL,
    // Pretend the fundraising popup was already dismissed so it doesn't block
    // the other tests. fundraisingPopup.test.ts opts back in.
    storageState: {
      cookies: [],
      origins: [
        {
          origin: baseURL,
          localStorage: [
            { name: "fundraising-popup-dismissed-eoy2026", value: "true" },
          ],
        },
      ],
    },
  },
  webServer: {
    command: `npm run ${webServerCommand}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
