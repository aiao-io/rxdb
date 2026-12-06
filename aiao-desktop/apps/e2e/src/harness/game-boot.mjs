const selector = '.win[data-app="saltline"]:not(.closing) [data-saltline-frame]';

async function sample(page, url, timeout, settling) {
  const handle = await page.waitForFunction(
    ({ selector, url, settling }) => {
      const frame = document.querySelector(selector);
      const doc = frame?.contentDocument;
      const view = doc?.defaultView ?? (doc ? frame.contentWindow : null);
      if (settling && (view?.location.href !== url || (!view.__ready && !view.__fatal && !view.standin))) return null;
      return {
        url: view?.location.href ?? null,
        standin: Boolean(view?.standin),
        ready: view?.__ready === true,
        fatal: view?.__fatal ?? null,
        errors: view?.__errors?.slice(0, 3) ?? null,
        isolated: view?.crossOriginIsolated === true,
        screen: doc?.querySelector('.menu')?.dataset.screen ?? null,
        frames: view?.__frames ?? null,
        lifecycle: view?.saltlineDesktop?.state ?? null,
        lifecycleError: view?.saltlineDesktop?.error ?? null,
        stage: doc?.querySelector('#boot-msg')?.textContent ?? null
      };
    },
    { selector, url, settling },
    { timeout, polling: 1_000 }
  );
  try {
    return await handle.jsonValue();
  } finally {
    await handle.dispose();
  }
}

/** 就绪判断和现场读数在同一次页面任务中完成，不重新定位已在渲染的 iframe。 */
export async function observeGameBoot(page, url) {
  try {
    const snapshot = await sample(page, url, 120_000, true);
    const passed =
      snapshot.url === url &&
      !snapshot.standin &&
      snapshot.ready &&
      snapshot.fatal === null &&
      snapshot.errors?.length === 0 &&
      snapshot.isolated &&
      snapshot.screen === 'title';
    return { passed, snapshot, error: null };
  } catch (error) {
    const snapshot = await sample(page, url, 10_000, false).catch(() => null);
    return { passed: false, snapshot, error: error.message };
  }
}
