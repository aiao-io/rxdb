const timeout = 3_000;
const polling = 100;

/** 验证菜单动作隐藏了原来的两个窗口，不把关闭、替换或未结束的最小化动画计为通过。 */
export async function verifyHiddenWindows(page, selector, hide) {
  const opening = await page
    .waitForFunction(
      target => {
        const nodes = [...document.querySelectorAll(target)];
        if (nodes.length !== 2 || nodes.some(node => node.classList.contains('opening'))) return null;
        const ids = nodes.map(node => node.id);
        return ids.every(Boolean) && new Set(ids).size === 2 ? ids : null;
      },
      selector,
      { timeout, polling }
    )
    .catch(() => null);
  if (!opening) return false;
  const ids = await opening.jsonValue();
  await opening.dispose();
  await hide();
  const settled = await page
    .waitForFunction(
      ({ selector, ids }) => {
        const nodes = [...document.querySelectorAll(selector)];
        if (nodes.length !== ids.length) return false;
        return ids.every(id => {
          const node = nodes.find(node => node.id === id);
          return node?.classList.contains('mini') && getComputedStyle(node).visibility === 'hidden';
        });
      },
      { selector, ids },
      { timeout, polling }
    )
    .catch(() => null);
  if (!settled) return false;
  await settled.dispose();
  return true;
}
