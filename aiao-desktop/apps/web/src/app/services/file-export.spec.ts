import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { type FsNode } from '../disk/disk-tree';
import { configureServices } from '../testing/angular';
import { FileExport, exportableFile, trackFileDrag } from './file-export';
import { FileSystem } from './file-system';
import { Toast } from './toast';

const native = vi.hoisted(() => ({ invoke: vi.fn<(command: string, args?: unknown) => Promise<unknown>>() }));
vi.mock('@tauri-apps/api/core', () => native);

const file: FsNode = { name: '例子.mp3', path: ['Music', '例子.mp3'], kind: 'file', icon: '', k: '', hidden: false };

function gesture() {
  const view = new EventTarget();
  const handoff = vi.fn();
  const start = vi.fn(async () => undefined);
  const fail = vi.fn();
  const bytes = new Uint8Array([0x49, 0x44, 0x33, 0xff]);
  const read = vi.fn<() => Promise<Uint8Array>>(async () => bytes);
  const edge = Promise.withResolvers<boolean>();
  const finish = trackFileDrag(view, () => edge.promise, read, start, handoff, fail);
  return { handoff, start, fail, bytes, read, finish, edge, view };
}

describe('文件导出', () => {
  it('只支持有真实路径的普通文件，保留 MP3 的文件名', () => {
    expect(exportableFile(file)).toBe(true);
    expect(exportableFile({ ...file, kind: 'folder' })).toBe(false);
    expect(exportableFile({ ...file, path: null })).toBe(false);
    expect(exportableFile({ ...file, name: 'Test.app' })).toBe(false);
    expect(exportableFile(undefined)).toBe(false);
  });

  it('宿主确认越界之前不读文件，越界后只移交一次', async () => {
    const { edge, handoff, start, bytes, read, fail } = gesture();
    expect(read).not.toHaveBeenCalled();
    edge.resolve(true);
    await vi.waitFor(() => expect(start).toHaveBeenCalledExactlyOnceWith(bytes));
    expect(handoff).toHaveBeenCalledTimes(1);
    expect(read).toHaveBeenCalledTimes(1);
    expect(fail).not.toHaveBeenCalled();
  });

  it('留在窗口、读完前松手、按 Esc 或主动取消时不移交', async () => {
    const inside = gesture();
    inside.edge.resolve(false);
    const released = gesture();
    const reading = Promise.withResolvers<Uint8Array>();
    released.read.mockReturnValueOnce(reading.promise);
    released.edge.resolve(true);
    await vi.waitFor(() => expect(released.read).toHaveBeenCalledTimes(1));
    released.view.dispatchEvent(new Event('mouseup'));
    reading.resolve(released.bytes);
    const escaped = gesture();
    escaped.view.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
    escaped.edge.resolve(true);
    const cancelled = gesture();
    cancelled.finish();
    cancelled.edge.resolve(true);
    await Promise.resolve();
    await Promise.resolve();
    for (const { handoff, start } of [inside, released, escaped, cancelled]) {
      expect(handoff).not.toHaveBeenCalled();
      expect(start).not.toHaveBeenCalled();
    }
    expect(inside.read).not.toHaveBeenCalled();
    expect(escaped.read).not.toHaveBeenCalled();
  });

  it('读取失败或系统拖放失败交给调用方显示', async () => {
    const error = new Error('disk error');
    const reading = gesture();
    reading.read.mockRejectedValueOnce(error);
    reading.edge.resolve(true);
    await vi.waitFor(() => expect(reading.fail).toHaveBeenCalledExactlyOnceWith(error));
    expect(reading.handoff).not.toHaveBeenCalled();
    const starting = gesture();
    starting.start.mockRejectedValueOnce(error);
    starting.edge.resolve(true);
    await vi.waitFor(() => expect(starting.fail).toHaveBeenCalledExactlyOnceWith(error));
  });
});

function setupExport(href: string) {
  const bytes = new Uint8Array([0x49, 0x44, 0x33, 0x00, 0xff]);
  const read = vi.fn<FileSystem['read']>(async () => bytes);
  const show = vi.fn<Toast['show']>();
  const link = { href: '', download: '', click: vi.fn() };
  const defaultView = Object.assign(new EventTarget(), { location: { href }, innerWidth: 800, innerHeight: 600 });
  configureServices([
    FileExport,
    { provide: FileSystem, useValue: { read } },
    { provide: Toast, useValue: { show } },
    { provide: DOCUMENT, useValue: { defaultView, createElement: () => link } }
  ]);
  return { exporter: TestBed.inject(FileExport), bytes, read, show, link, defaultView };
}

describe('FileExport', () => {
  it('Web 用原文件名下载原始字节，仅安装版追踪拖出', async () => {
    const { exporter, bytes, read, link } = setupExport('https://desktop.aiao.io/');
    let actual: Promise<ArrayBuffer> | undefined;
    link.click.mockImplementation(() => {
      actual = fetch(link.href).then(response => response.arrayBuffer());
    });
    await exporter.download({ ...file, kind: 'folder' });
    expect(read).not.toHaveBeenCalled();
    await exporter.download(file);
    expect(link.download).toBe(file.name);
    expect(actual).toBeDefined();
    expect(new Uint8Array(await actual!)).toEqual(bytes);
    expect(exporter.track(file, vi.fn())).toBeUndefined();
  });

  it('进入原生拖放时发送原文件名与二进制字节', async () => {
    const { exporter, read, bytes } = setupExport('tauri://localhost/');
    native.invoke.mockReset().mockResolvedValueOnce(true).mockResolvedValueOnce(undefined);
    const handoff = vi.fn();
    exporter.track(file, handoff);
    await vi.waitFor(() => {
      expect(native.invoke).toHaveBeenNthCalledWith(1, 'desktop_wait_for_file_drag');
      expect(native.invoke).toHaveBeenNthCalledWith(2, 'desktop_drag_file', {
        name: file.name,
        data: Buffer.from(bytes).toString('base64')
      });
    });
    expect(read).toHaveBeenCalledExactlyOnceWith(file.path);
    expect(handoff).toHaveBeenCalledTimes(1);
  });

  it('下载遇到读取错误时显示原因', async () => {
    const { exporter, read, show, link } = setupExport('https://desktop.aiao.io/');
    read.mockRejectedValueOnce(new Error('Disk unavailable'));
    await exporter.download(file);
    expect(show).toHaveBeenCalledExactlyOnceWith('Disk unavailable');
    expect(link.click).not.toHaveBeenCalled();
  });
});
