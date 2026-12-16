import { expect, test } from '@playwright/test';

test('production routes render and navigation hydrates', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	const response = await page.goto('/');
	expect(response?.status()).toBe(200);
	await expect(page.getByRole('link', { name: 'Cvičiště' })).toBeVisible();

	for (const [label, route] of [
		['Prstová abeceda', '/sign-alphabet'],
		['Učitel', '/learn'],
		['Konverzace', '/conversation'],
		['Cvičiště', '/playground']
	]) {
		await page.getByRole('link', { name: label, exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`${route}$`));
		await expect(page.getByRole('link', { name: label, exact: true })).toBeVisible();
	}
	await expect(page.locator('canvas').first()).toBeVisible();
	expect(errors).toEqual([]);
});

test('playground loads its 3D model and translates a letter', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	const model = page.waitForResponse((response) =>
		response.url().endsWith('/models/Model.glb') && response.ok()
	);
	await page.goto('/playground');
	await model;
	await expect(page.locator('canvas').first()).toBeVisible();
	await page.getByPlaceholder('Zde napište text k přehrání').fill('A');
	await page.getByRole('button', { name: 'Přeložit' }).click();
	await expect(page.locator('#text')).toHaveText('A');
	expect(errors).toEqual([]);
});
