// @vitest-environment happy-dom

import '@angular/compiler';

import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { DESKTOP_MESSAGES_EN } from '../../i18n/messages-en';
import { DesktopWidgets } from '../../services/desktop-widgets';
import { configureServices } from '../../testing/angular';
import { WidgetGallery } from './widget-gallery';

function setup(ids: readonly string[] = ['calendar', 'weather']) {
  const widgets = {
    ids: signal(ids),
    editing: signal(true),
    add: vi.fn(),
    stopEditing: vi.fn()
  };
  const i18n = new I18n({
    defaultLocale: 'en',
    deviceLocale: 'en',
    namespace: 'desktop',
    catalogs: [{ locale: 'en', namespace: 'desktop', messages: DESKTOP_MESSAGES_EN }]
  });
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: I18N, useValue: i18n },
    { provide: DesktopWidgets, useValue: widgets }
  ]);
  const fixture = TestBed.createComponent(WidgetGallery);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement, widgets };
}

const cardsOf = (root: HTMLElement): Element[] => [...root.querySelectorAll('.wg-card')];

describe('WidgetGallery 小组件库', () => {
  it('渲染注册表里的全部小组件，名称用应用名文案，图标带 data-icon', () => {
    const { root } = setup();
    const cards = cardsOf(root);
    expect(cards).toHaveLength(3);
    expect(cards.map(card => card.querySelector('.wg-name')?.textContent?.trim())).toEqual([
      'Calendar',
      'Weather',
      'Stocks'
    ]);
    expect(cards.map(card => card.querySelector('svg')?.getAttribute('data-icon'))).toEqual([
      'app-calendar',
      'app-weather',
      'app-stocks'
    ]);
  });

  it('已添加的小组件显示 Added 且按钮禁用，未添加的可点 Add', () => {
    const { root } = setup(['calendar', 'weather']);
    const adds = cardsOf(root).map(card => card.querySelector<HTMLButtonElement>('.wg-add'));
    expect(adds[0]?.disabled).toBe(true);
    expect(adds[0]?.textContent?.trim()).toBe('Added');
    expect(adds[1]?.disabled).toBe(true);
    expect(adds[2]?.disabled).toBe(false);
    expect(adds[2]?.textContent?.trim()).toBe('Add');
  });

  it('点 Add 调 add，点 Done 调 stopEditing', () => {
    const { root, widgets } = setup();
    cardsOf(root)[2]?.querySelector<HTMLButtonElement>('.wg-add')?.click();
    expect(widgets.add).toHaveBeenCalledWith('stocks');
    root.querySelector<HTMLButtonElement>('.wg-done')?.click();
    expect(widgets.stopEditing).toHaveBeenCalledOnce();
  });

  it('全部移除后每个小组件都可添加', () => {
    const { root } = setup([]);
    const adds = cardsOf(root).map(card => card.querySelector<HTMLButtonElement>('.wg-add'));
    expect(adds.every(add => add && !add.disabled)).toBe(true);
  });
});
