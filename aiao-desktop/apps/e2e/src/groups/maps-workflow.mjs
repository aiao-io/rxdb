import AxeBuilder from '@axe-core/playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { pressUntil } from '../harness/a11y.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const REJECTED_TILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==',
  'base64'
);

const RETINA_TILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAgAAAAIAAQAAAADcA+lXAAAANklEQVR4nO3BAQEAAACCIP+vbkhAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8G4IAAAHSeInwAAAAAElFTkSuQmCC',
  'base64'
);
const KEY_LABEL = 'CARTO Basemaps API key';
const TEST_KEY = 'fixture-maps-key';
export const CARTO_TILES = 'https://basemaps.cartocdn.com/**';

export const fulfillMapTile = (route, body = RETINA_TILE) =>
  route.fulfill({
    contentType: 'image/png',
    body,
    headers: { 'access-control-allow-origin': '*' }
  });

export async function checkMapAccessibility({ page, helpers }) {
  await helpers.launch('Maps');
  const maps = helpers.win('maps');
  const form = maps.getByRole('form', { name: KEY_LABEL });
  await expect(form).toBeVisible();
  const keyAxe = await new AxeBuilder({ page }).include('.win[data-app="maps"]').analyze();
  const keyStop = await pressUntil(page, focus => focus.app === 'maps' && focus.id?.endsWith('-map-key-input'));
  expect(keyStop.found).toBe(true);
  await page.keyboard.type(TEST_KEY);
  await page.keyboard.press('Enter');
  await expect(form).toBeHidden();
  await expect(maps.getByRole('button', { name: 'Retry map' })).toBeVisible();
  const places = maps.getByRole('complementary', { name: 'Places' });
  const toggle = maps.getByRole('button', { name: 'Places', exact: true });
  const sidebarStop = await pressUntil(page, focus => focus.app === 'maps' && focus.name === 'Places');
  expect(sidebarStop.found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(places).toBeHidden();
  await page.keyboard.press('Space');
  await expect(places).toBeVisible();
  const landmarkStop = await pressUntil(page, focus => focus.app === 'maps' && focus.name.startsWith('Eiffel Tower'));
  expect(landmarkStop.found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(maps.locator('[data-card]').getByRole('heading')).toHaveText('Eiffel Tower');
  const mapStop = await pressUntil(page, focus => focus.app === 'maps' && focus.name === 'Retry map');
  expect(mapStop.found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(maps.getByRole('button', { name: 'Retry map' })).toBeVisible();
  const mapsAxe = await new AxeBuilder({ page }).include('.win[data-app="maps"]').analyze();
  return [...keyAxe.violations, ...mapsAxe.violations];
}

export const mapsWorkflow = {
  name: 'maps-workflow',
  description: '地图地点栏与键盘、地标搜索、比例尺、坐标链接、收藏和最近地点恢复',
  keys: [
    'mapsWorkflow.keyboardAndAxe',
    'mapsWorkflow.localPlaces',
    'mapsWorkflow.viewportAndLinks',
    'mapsWorkflow.placePersistence'
  ],
  async run(session) {
    const { page, context, helpers } = session;
    const result = traced('maps-workflow');
    let searchRequests = 0;
    const keys = [];
    await context.route(CARTO_TILES, route => {
      const key = new URL(route.request().url()).searchParams.get('key');
      keys.push(key);
      return fulfillMapTile(route, key === 'fixture-authorized-key' ? RETINA_TILE : REJECTED_TILE);
    });
    await context.route('https://nominatim.openstreetmap.org/**', route => {
      searchRequests++;
      return route.abort();
    });
    await session.openDesktop();
    expect(await checkMapAccessibility(session)).toEqual([]);
    result.keyboardAndAxe = true;

    const maps = helpers.win('maps');
    const search = maps.getByRole('textbox', { name: 'Search Maps' });
    expect(keys.length).toBeGreaterThan(0);
    expect(new Set(keys)).toEqual(new Set([TEST_KEY]));
    await expect(maps.locator('.pane img')).toHaveCount(0);
    await expect(maps.getByRole('alert')).toContainText('Check your API key and its allowed domains');
    await maps.getByRole('button', { name: KEY_LABEL }).click();
    const key = maps.getByRole('form', { name: KEY_LABEL }).getByLabel(KEY_LABEL, { exact: true });
    await key.fill('fixture-authorized-key');
    await key.press('Enter');
    const tile = maps.locator('.pane img.in').first();
    await expect(tile).toBeVisible();
    await expect(tile).toHaveAttribute('crossorigin', 'anonymous');
    await expect(tile).toHaveAttribute('referrerpolicy', 'strict-origin');
    await expect(tile).toHaveAttribute('src', /[?]key=fixture-authorized-key$/);
    await expect(maps.getByRole('alert')).toHaveCount(0);
    await search.fill('Golden Gate');
    const matches = maps.getByRole('region', { name: 'Search Results' });
    await matches.getByRole('button', { name: /Golden Gate Bridge/ }).click();
    const card = maps.locator('[data-card]');
    await expect(card.getByRole('heading')).toHaveText('Golden Gate Bridge');
    await expect(
      maps.getByRole('region', { name: 'Recent' }).getByRole('button', { name: /Golden Gate Bridge/ })
    ).toBeVisible();
    expect(searchRequests).toBe(0);
    result.localPlaces = true;

    const region = maps.getByRole('region', { name: 'Map', exact: true });
    const scale = region.locator('[data-map-scale]');
    await expect(scale).toHaveText('200 m');
    await region.getByRole('button', { name: 'Zoom In' }).click();
    await expect(scale).toHaveText('100 m');
    const pin = region.locator('.pin');
    const centered = await pin.evaluate(element => element.style.left);
    await region.press('ArrowRight');
    await expect.poll(() => pin.evaluate(element => element.style.left)).not.toBe(centered);
    await expect(card.getByRole('heading')).toHaveText('Golden Gate Bridge');
    await region.getByRole('button', { name: 'Center on selected place' }).click();
    await expect.poll(() => pin.evaluate(element => element.style.left)).toBe(centered);
    await expect(card.getByRole('link', { name: /Directions in OpenStreetMap/ })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/directions?to=37.8199,-122.4783'
    );
    await expect(region.getByRole('link', { name: /Open 3D view in F4 Map/ })).toHaveAttribute(
      'href',
      'https://demo.f4map.com/#lat=37.8199&lon=-122.4783&zoom=18'
    );
    result.viewportAndLinks = true;

    const favourites = maps.getByRole('region', { name: 'Favourites' });
    const saved = favourites.getByRole('button', { name: /Golden Gate Bridge/ });
    const recent = maps.getByRole('region', { name: 'Recent' });
    const saveAction = card.getByRole('button', { name: 'Save', exact: true });
    await expect(saveAction).toHaveAccessibleDescription('Save to Favourites');
    await saveAction.click();
    await expect(saved).toBeVisible();
    await page.reload();
    await helpers.restored();
    await expect(tile).toHaveAttribute('src', /[?]key=fixture-authorized-key$/);
    await expect(recent.getByRole('button', { name: /Golden Gate Bridge/ })).toBeVisible();
    await saved.click();
    await expect(card.getByRole('heading')).toHaveText('Golden Gate Bridge');
    const removeAction = card.getByRole('button', { name: 'Saved', exact: true });
    await expect(removeAction).toHaveAccessibleDescription('Remove from Favourites');
    await removeAction.click();
    await expect(saved).toHaveCount(0);
    await recent.getByRole('button', { name: 'Clear Recents' }).click();
    await expect(recent).toContainText('No recent places');
    await maps.getByRole('button', { name: KEY_LABEL }).click();
    await maps.getByRole('button', { name: 'Remove Key' }).click();
    await expect(maps.getByRole('form', { name: KEY_LABEL })).toBeVisible();
    await expect(maps.locator('.pane img')).toHaveCount(0);
    result.placePersistence = true;

    return { mapsWorkflow: result };
  }
};
