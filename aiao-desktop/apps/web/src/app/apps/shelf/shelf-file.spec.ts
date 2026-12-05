// @vitest-environment happy-dom

import '@angular/compiler';

import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { configureServices } from '../../testing/angular';
import { ShelfFile } from './shelf-file';

it('用按钮打开本机文件，关闭预览时把焦点还给按钮', async () => {
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: I18N, useValue: new I18n({ defaultLocale: 'en', deviceLocale: 'en', namespace: 'desktop' }) }
  ]);
  const fixture = TestBed.createComponent(ShelfFile);
  vi.spyOn(fixture.componentInstance, 'reader').mockReturnValue('books');
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const open = root.querySelector<HTMLButtonElement>('button.btn');
  const picker = root.querySelector<HTMLInputElement>('input[type=file]')!;
  const openPicker = vi.spyOn(picker, 'click');
  expect(open?.textContent?.trim()).toBe('Open a local file (.txt,.md)');
  expect(open?.getAttribute('tabindex')).toBe('0');
  expect(picker.hidden).toBe(true);
  open?.click();
  expect(openPicker).toHaveBeenCalledOnce();

  const selection = new DataTransfer();
  selection.items.add(new File(['Local text'], 'test.txt'));
  picker.files = selection.files;
  picker.dispatchEvent(new Event('change', { bubbles: true }));
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelector('pre')?.textContent).toBe('Local text');

  root.querySelector<HTMLButtonElement>('section button')?.click();
  fixture.detectChanges();
  expect(root.querySelector('pre')).toBeNull();
  expect(document.activeElement).toBe(open);
});
