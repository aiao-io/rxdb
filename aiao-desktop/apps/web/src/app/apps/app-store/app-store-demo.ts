import { useI18n } from '@aiao/rxdb-i18n-angular';
import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';

import { Icon } from '../../shared/icon';
import { DESKTOP_APP_MANIFESTS } from '../app-manifests';
import { filterCatalog } from './app-store-model';
import { DemoSection, STORE_CATEGORIES, StoreCategory } from './app-store-sections';

const DEMO_APPS = [
  { id: 'notes', category: 'work' },
  { id: 'freeform', category: 'create' },
  { id: 'vscode', category: 'develop' },
  { id: 'photos', category: 'create' },
  { id: 'saltline', category: 'play' },
  { id: 'reminders', category: 'work' }
] as const satisfies readonly { id: keyof typeof DESKTOP_APP_MANIFESTS; category: StoreCategory }[];

type DemoAppId = (typeof DEMO_APPS)[number]['id'];

@Component({
  selector: 'app-store-demo',
  imports: [Icon, NgOptimizedImage],
  templateUrl: './app-store-demo.html',
  styleUrl: './app-store-demo.scss'
})
export class AppStoreDemo {
  protected readonly i18n = useI18n();
  protected readonly categories = STORE_CATEGORIES;
  protected readonly searching = computed(() => !!this.query().trim());
  protected readonly title = computed(() =>
    this.i18n.t(this.searching() ? 'apps.appstore.demo.searchResults' : `apps.appstore.section.${this.section()}`)
  );
  protected readonly apps = computed(() => {
    const apps = DEMO_APPS.map(({ id, category }) => {
      const { nameKey, icon } = DESKTOP_APP_MANIFESTS[id];
      return { id, category, name: this.i18n.t(nameKey), icon, summary: this.i18n.t(`apps.appstore.demo.app.${id}`) };
    });
    if (this.searching()) return filterCatalog(apps, app => `${app.name} ${app.summary}`, this.query());
    return this.section() === 'discover' ? apps : apps.filter(app => app.category === this.section());
  });
  protected readonly added = signal<ReadonlySet<DemoAppId>>(new Set());
  protected readonly lastAdded = signal('');

  readonly section = input.required<DemoSection>();
  readonly query = input.required<string>();
  readonly navigate = output<DemoSection>();

  protected add(id: DemoAppId, name: string): void {
    if (this.added().has(id)) return;
    this.added.update(items => new Set([...items, id]));
    this.lastAdded.set(name);
  }
}
