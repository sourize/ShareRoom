import { defineConfig, devices } from "@playwright/test"

// Needs `npx supabase start`, .env.local and `npm run build` first.
const port = 3217

export default defineConfig({
    testDir: "tests/e2e",
    fullyParallel: true,
    workers: 3,
    forbidOnly: !!process.env.CI,
    reporter: "list",
    use: {
        baseURL: `http://localhost:${port}`,
        actionTimeout: 8_000,
        trace: "retain-on-failure",
        // PW_CHROMIUM points at an already installed browser.
        launchOptions: { executablePath: process.env.PW_CHROMIUM },
    },
    projects: [
        { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
        { name: "phone", use: devices["Pixel 7"] },
    ],
    webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: !process.env.CI },
})
