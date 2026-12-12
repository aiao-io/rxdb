// @vitest-environment happy-dom

import '@angular/compiler';

import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { DESKTOP_I18N_NAMESPACE } from '../../i18n/desktop-i18n';
import { DESKTOP_MESSAGES_EN } from '../../i18n/messages-en';
import { DESKTOP_MESSAGES_ZH } from '../../i18n/messages-zh';
import { configureServices } from '../../testing/angular';
import { ExternalContentPage } from './external-content-page';

it('来源说明列出本地内容和外网请求，切换语言时同一页的每项说明一起更新', async () => {
  const namespace = DESKTOP_I18N_NAMESPACE;
  const i18n = new I18n({
    namespace,
    defaultLocale: 'en',
    deviceLocale: 'en',
    catalogs: [
      { namespace, locale: 'en', messages: DESKTOP_MESSAGES_EN },
      { namespace, locale: 'zh-Hans', messages: DESKTOP_MESSAGES_ZH }
    ]
  });
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: I18N, useValue: i18n }
  ]);
  const fixture = TestBed.createComponent(ExternalContentPage);
  const root = fixture.nativeElement as HTMLElement;
  const text = (selector: string) => root.querySelector(selector)?.textContent;
  const hosts = () =>
    [...root.querySelectorAll('[data-external-host]')].map(row => row.getAttribute('data-external-host'));
  const weather = '[data-external-host="api.open-meteo.com"]';
  fixture.detectChanges();
  const englishHosts = hosts();

  expect(text('h2')).toBe('Where this desktop gets its content');
  expect(text(`${weather} [data-external-sends]`)).toContain('temperature unit');
  expect(text(`${weather} [data-external-apps]`)).toBe('Desktop, Weather');
  expect(root.textContent).toContain('demo market data');

  await i18n.setLocale('zh-Hans');
  fixture.detectChanges();

  expect(hosts()).toEqual(englishHosts);
  expect(text('h2')).toBe('此桌面的内容来源');
  expect(text(`${weather} [data-external-apps]`)).toBe('桌面、天气');
  expect(text('[data-external-safari-sites]')).toContain('直接加载');
  expect(text('.ec-tag')).toBe('打开时请求');
  for (const node of root.querySelectorAll('[data-external-notice], .ec-row p, .ec-links span')) {
    expect(node.textContent).toMatch(/\p{Script=Han}/u);
    expect(node.textContent).not.toContain('shell.help.externalContent.sources.');
  }
  expect(root.querySelector('a, img, iframe, audio, video')).toBeNull();
  i18n.destroy();
});
