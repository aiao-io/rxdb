// @vitest-environment happy-dom

import '@angular/compiler';

import { readFileSync } from 'node:fs';

import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { DESKTOP_MESSAGES_EN } from '../../i18n/messages-en';
import { DESKTOP_MESSAGES_ZH } from '../../i18n/messages-zh';
import { DesktopWidgetId, DesktopWidgets } from '../../services/desktop-widgets';
import { configureServices } from '../../testing/angular';
import { WidgetGallery } from './widget-gallery';
import { WidgetPreview } from './widget-preview';

function setup(ids: readonly DesktopWidgetId[] = ['calendar', 'weather'], locale = 'en') {
  const active = signal(ids);
  const widgets = {
    ids: active,
    add: vi.fn((id: DesktopWidgetId) => active.update(current => [...current, id])),
    stopEditing: vi.fn()
  };
  const i18n = new I18n({
    defaultLocale: 'en',
    deviceLocale: locale,
    namespace: 'desktop',
    catalogs: [
      { locale: 'en', namespace: 'desktop', messages: DESKTOP_MESSAGES_EN },
      { locale: 'zh', namespace: 'desktop', messages: DESKTOP_MESSAGES_ZH }
    ]
  });
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: I18N, useValue: i18n },
    { provide: DesktopWidgets, useValue: widgets }
  ]);
  for (const [component, name] of [[WidgetGallery, 'widget-gallery'], [WidgetPreview, 'widget-preview']] as const) {
    const template = readFileSync(`src/app/components/widgets/${name}.html`, 'utf8');
    TestBed.overrideComponent(component, { set: { template, templateUrl: undefined, styleUrl: undefined } });
  }
  const fixture = TestBed.createComponent(WidgetGallery);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const input = (value: string) => {
    const search = root.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = value;
    search.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  return { fixture, root, widgets, input };
}

const button = (root: HTMLElement, text: string): HTMLButtonElement =>
  [...root.querySelectorAll('button')].find(node => node.textContent?.trim() === text)!;
const preview = (root: HTMLElement, id: DesktopWidgetId): HTMLButtonElement =>
  root.querySelector<HTMLButtonElement>(`.wg-card[data-widget="${id}"]`)!;
const categories = (root: HTMLElement) => [...root.querySelectorAll('.wg-category')].map(node => node.textContent?.trim());

describe('WidgetGallery 小组件库', () => {
  it('打开时选中所有小组件，显示搜索框、应用分类及包含内容的预览', () => {
    const { root } = setup();
    expect(root.querySelector('input')?.getAttribute('aria-label')).toBe('Search Widgets');
    expect(categories(root)).toEqual(['All Widgets', 'Calendar', 'Stocks', 'Weather']);
    expect(button(root, 'All Widgets').getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.wg-suggestions')?.querySelectorAll('app-widget-preview')).toHaveLength(3);
    expect(preview(root, 'calendar').textContent?.trim()).not.toBe('');
    expect(preview(root, 'stocks').getAttribute('aria-label')).toBe('Add Stocks widget');
  });

  it('选择应用只显示该应用的预览，再选所有小组件返回图库', () => {
    const { root, fixture } = setup();
    button(root, 'Weather').click();
    fixture.detectChanges();
    expect(button(root, 'Weather').getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.wg-suggestions')).toBeNull();
    expect(root.querySelectorAll('.wg-card')).toHaveLength(1);
    expect(preview(root, 'weather')).toBeTruthy();
    button(root, 'All Widgets').click();
    fixture.detectChanges();
    expect(root.querySelector('.wg-suggestions')).not.toBeNull();
  });

  it('搜索忽略大小写及首尾空白，空结果可清除', () => {
    const { root, fixture, input } = setup();
    button(root, 'Calendar').click();
    fixture.detectChanges();
    input('  sToCk  ');
    expect(categories(root)).toEqual(['All Widgets', 'Stocks']);
    expect(root.querySelectorAll('.wg-card')).toHaveLength(1);
    expect(preview(root, 'stocks')).toBeTruthy();
    input('missing');
    expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe('No widgets found');
    root.querySelector<HTMLButtonElement>('[aria-label="Clear Search"]')?.click();
    fixture.detectChanges();
    expect((root.querySelector('input') as HTMLInputElement).value).toBe('');
    expect(categories(root)).toHaveLength(4);
  });

  it('搜索匹配当前语言的应用名和英文应用标识', () => {
    const { root, input } = setup([], 'zh');
    input('天');
    expect(root.querySelectorAll('.wg-card')).toHaveLength(1);
    expect(preview(root, 'weather')).toBeTruthy();
    input('ＣＡＬＥＮＤＡＲ');
    expect(root.querySelectorAll('.wg-card')).toHaveLength(1);
    expect(preview(root, 'calendar')).toBeTruthy();
  });

  it('预览可以添加，已添加的预览不会重复添加，完成退出编辑', () => {
    const { root, fixture, widgets } = setup();
    const stocks = preview(root, 'stocks');
    const weather = preview(root, 'weather');
    expect(stocks.draggable).toBe(true);
    expect(weather.draggable).toBe(false);
    expect(weather.getAttribute('aria-disabled')).toBe('true');
    weather.click();
    stocks.click();
    fixture.detectChanges();
    expect(stocks.getAttribute('aria-disabled')).toBe('true');
    expect(stocks.getAttribute('aria-label')).toBe('Stocks widget added');
    stocks.click();
    expect(widgets.add).toHaveBeenCalledExactlyOnceWith('stocks');
    button(root, 'Done').click();
    expect(widgets.stopEditing).toHaveBeenCalledOnce();
  });
});
