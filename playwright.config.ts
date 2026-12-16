import { defineConfig } from '@playwright/test';

const port = 4173;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
	testDir: './tests',
	use: {
		baseURL,
		launchOptions: {
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
			args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
		}
	},
	webServer: {
		command: 'node build',
		url: baseURL,
		env: { HOST: '127.0.0.1', PORT: String(port), NODE_ENV: 'production' }
	}
});
