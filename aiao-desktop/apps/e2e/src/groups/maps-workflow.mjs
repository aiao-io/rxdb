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
  await expect(maps.getByRole('button', { name: 'Retry map' })).toBeVisible();
  const removedActions = maps
    .getByRole('link', { name: /Directions|3D|Request a CARTO key/ })
    .or(maps.getByRole('button', { name: KEY_LABEL }));
  await expect(removedActions).toHaveCount(0, { timeout: 3_000 });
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
  return mapsAxe.violations;
}

export const mapsWorkflow = {
  name: 'maps-workflow',
  description: '地图地点栏与键盘、地标搜索、缩放与比例尺、收藏和最近地点恢复',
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
    const keys = new Set();
    let rejectTiles = true;
    await context.route(CARTO_TILES, route => {
      const url = new URL(route.request().url());
      const key = url.searchParams.get('key');
      keys.add(key);
      if (Number(url.pathname.split('/').at(-3)) > 18) {
        return route.fulfill({ status: 403, headers: { 'access-control-allow-origin': '*' } });
      }
      return fulfillMapTile(route, rejectTiles ? REJECTED_TILE : RETINA_TILE);
    });
    await context.route('https://nominatim.openstreetmap.org/**', route => {
      searchRequests++;
      return route.abort();
    });
    await session.openDesktop();
    await page.evaluate(() => sessionStorage.setItem('maps:carto-key-override', 'fixture-obsolete-key'));
    expect(await checkMapAccessibility(session)).toEqual([]);
    result.keyboardAndAxe = true;

    const maps = helpers.win('maps');
    const search = maps.getByRole('textbox', { name: 'Search Maps' });
    expect(keys.size).toBe(1);
    const [defaultKey] = keys;
    expect(defaultKey?.startsWith('cb1_')).toBe(true);
    await expect(maps.locator('.pane img')).toHaveCount(0);
    await expect(maps.getByRole('alert')).toContainText('CARTO tiles could not be loaded');
    rejectTiles = false;
    await maps.getByRole('button', { name: 'Retry map' }).click();
    const tile = maps.locator('.pane img.in').first();
    await expect(tile).toBeVisible();
    await expect(tile).toHaveAttribute('crossorigin', 'anonymous');
    await expect(tile).toHaveAttribute('referrerpolicy', 'strict-origin');
    expect(keys.size).toBe(1);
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
    const zoomIn = region.getByRole('button', { name: 'Zoom In' });
    await expect(scale).toHaveText('200 m');
    await zoomIn.click();
    await expect(scale).toHaveText('100 m');
    const pin = region.locator('.pin');
    const centered = await pin.evaluate(element => element.style.left);
    await region.press('ArrowRight');
    await expect.poll(() => pin.evaluate(element => element.style.left)).not.toBe(centered);
    await expect(card.getByRole('heading')).toHaveText('Golden Gate Bridge');
    await region.getByRole('button', { name: 'Center on selected place' }).click();
    await expect.poll(() => pin.evaluate(element => element.style.left)).toBe(centered);
    for (const distance of ['50 m', '20 m', '20 m']) {
      await zoomIn.click();
      await expect(scale).toHaveText(distance);
    }
    await expect(zoomIn).toBeEnabled({ timeout: 3_000 });
    await zoomIn.click();
    await expect(scale).toHaveText('10 m');
    await expect(zoomIn).toBeDisabled();
    const nativeTile = /\/(?:rastertiles\/voyager|dark_all)\/18\//;
    await expect(tile).toHaveAttribute('src', nativeTile, { timeout: 3_000 });
    await expect
      .poll(() =>
        region.evaluate(map => {
          const bounds = map.getBoundingClientRect();
          const x = bounds.left + bounds.width / 2;
          const y = bounds.top + bounds.height / 2;
          const centerTile = Array.from(map.querySelectorAll('.pane img.in'), img => img.getBoundingClientRect()).find(
            tileBounds => tileBounds.left <= x && x < tileBounds.right && tileBounds.top <= y && y < tileBounds.bottom
          );
          return Math.round(centerTile?.width ?? 0);
        })
      )
      .toBe(1024);
    await expect(maps.getByRole('alert')).toHaveCount(0);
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
    await expect(tile).toBeVisible();
    expect(keys.size).toBe(1);
    await expect(recent.getByRole('button', { name: /Golden Gate Bridge/ })).toBeVisible();
    await saved.click();
    await expect(card.getByRole('heading')).toHaveText('Golden Gate Bridge');
    const removeAction = card.getByRole('button', { name: 'Saved', exact: true });
    await expect(removeAction).toHaveAccessibleDescription('Remove from Favourites');
    await removeAction.click();
    await expect(saved).toHaveCount(0);
    await recent.getByRole('button', { name: 'Clear Recents' }).click();
    await expect(recent).toContainText('No recent places');
    result.placePersistence = true;

    return { mapsWorkflow: result };
  }
};
