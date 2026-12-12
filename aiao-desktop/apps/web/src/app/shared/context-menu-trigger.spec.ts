import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const app = new URL('../', import.meta.url);

describe('自定义右键菜单的触屏入口', () => {
  it('桌面组件和内置应用用 appContextMenu 接收鼠标右键与触屏长按', () => {
    const directBindings = ['apps', 'components'].flatMap(directory => {
      const root = new URL(`${directory}/`, app);
      return readdirSync(root, { encoding: 'utf8', recursive: true })
        .filter(path => /\.(html|ts)$/.test(path) && !path.endsWith('.spec.ts'))
        .flatMap(path => {
          const source = readFileSync(new URL(path, root), 'utf8');
          return Array.from(
            source.matchAll(/\(contextmenu\)="([^"]+)"/g),
            match => `${directory}/${path}: ${match[1]}`
          );
        });
    });
    expect(directBindings).toEqual(['components/overlay-layer.html: shield($event)']);
  });
});
