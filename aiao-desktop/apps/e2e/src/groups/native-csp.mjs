import { createHash, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { expect as playwrightExpect } from 'playwright/test';

const expect = playwrightExpect.configure({ timeout: 10_000 });
const config = new URL('../../../tauri/src-tauri/tauri.conf.json', import.meta.url);

/** 对网页正式产物复现 Tauri 的文档策略，只补构建时的脚本哈希与响应时的样式 nonce。 */
export async function readNativePolicy({ page, distRoot }) {
  const [html, rawConfig] = await Promise.all([
    readFile(join(distRoot, 'index.html'), 'utf8'),
    readFile(config, 'utf8')
  ]);
  const nonce = randomBytes(16).toString('base64');
  const { body, scripts } = await page.evaluate(
    ({ html, nonce }) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      for (const style of doc.querySelectorAll('style:not([nonce])')) style.setAttribute('nonce', nonce);
      return {
        body: `<!doctype html>${doc.documentElement.outerHTML}`,
        scripts: [...doc.querySelectorAll('script:not([src])')].map(script => script.textContent)
      };
    },
    { html, nonce }
  );
  const hashes = scripts.map(script => `'sha256-${createHash('sha256').update(script).digest('base64')}'`).join(' ');
  const { csp } = JSON.parse(rawConfig).app.security;
  const policy = csp
    .split(';')
    .map(part => part.trim())
    .map(directive => {
      if (directive.startsWith('style-src ')) return `${directive} 'nonce-${nonce}'`;
      if (directive.startsWith('script-src ')) return `${directive} ${hashes}`;
      return directive;
    })
    .join('; ');
  return { body, policy };
}

async function installNativePolicy(session) {
  const { page, origin } = session;
  const { body, policy } = await readNativePolicy(session);
  await page.route(`${origin}/?boot=0`, async route => {
    const response = await route.fetch();
    const headers = { ...response.headers(), 'content-security-policy': policy };
    delete headers['content-length'];
    await route.fulfill({ response, body, headers });
  });
}

export const nativeCsp = {
  name: 'native-csp',
  description: '安装版 CSP 下的菜单、Finder、TextEdit 和缺少共享内存的 Terminal',
  keys: ['nativeCsp.finder', 'nativeCsp.menu', 'nativeCsp.textedit', 'nativeCsp.terminalWithoutSharedMemory'],
  async run(session) {
    await installNativePolicy(session);
    await session.openDesktop();
    const { page, helpers } = session;
    const menu = await page.locator('#mb-titles').evaluate(node => getComputedStyle(node).display === 'flex');
    const finder = await helpers
      .win('finder')
      .locator('app-finder')
      .evaluate(node => {
        const path = node.querySelector('[data-path]');
        return getComputedStyle(node).display === 'contents' && getComputedStyle(path).display === 'flex';
      });
    await helpers.desktopIcon('prasenx.txt').dispatchEvent('dblclick');
    const editor = helpers.win('textedit');
    await expect(editor.getByRole('status')).toContainText('Saved');
    const textedit = await editor.getByRole('textbox', { name: 'Document text' }).evaluate(node => {
      const style = getComputedStyle(node);
      return node.isContentEditable && style.whiteSpace === 'pre-wrap' && style.backgroundColor.startsWith('rgb(');
    });
    await page.evaluate(() => {
      Object.defineProperty(globalThis, 'SharedArrayBuffer', { value: undefined, configurable: true });
    });
    await helpers.launch('Terminal');
    const terminal = helpers.win('terminal');
    await expect(terminal.getByRole('status')).toContainText('The local shell requires shared memory');
    await expect(terminal.locator('.xterm')).toHaveCount(0);
    await expect(terminal.getByRole('button', { name: 'Remote Shell…', exact: true })).toBeEnabled();
    return { nativeCsp: { finder, menu, textedit, terminalWithoutSharedMemory: true } };
  }
};
