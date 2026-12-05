import { Component, computed, input } from '@angular/core';
import { liveQuery } from '../../data/live-query';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { PhotoArt } from '../../shared/photo-art';
import type { ShelfAppId } from './shelf-data';
import { ShelfItem, ShelfSection } from './shelf.entities';

const appIs = (app: ShelfAppId) => ({
  combinator: 'and' as const,
  rules: [{ field: 'app' as const, operator: '=' as const, value: app }]
});

@Component({
  selector: 'app-shelf-catalog',
  imports: [PhotoArt],
  host: { style: 'display: contents' },
  template: `
    <h2>{{ i18n.t('shelf.samples') }}</h2>
    @for (row of rows(); track row.id) {
      <div class="row">
        <h3>{{ row.heading }}</h3>
        <div class="covers">
          @for (item of row.items; track item.id) {
            <div class="alb">
              <div class="cv" [style.aspect-ratio]="row.ratio"><app-photo-art [index]="item.cover" /></div>
              <b>{{ item.title }}</b>
              <span>{{ item.detail }}</span>
            </div>
          }
        </div>
      </div>
    } @empty {
      @if (query().trim() && showEmpty()) {
        <p role="status">{{ i18n.t('shelf.empty') }}</p>
      }
    }
  `,
  styles: `
    .row {
      margin-bottom: 26px;
    }
    h3 {
      margin: 0 0 11px;
      font-size: 16px;
      font-weight: 650;
      letter-spacing: -0.015em;
    }
    .covers {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 16px 14px;
    }
    .cv {
      border-radius: 8px;
    }
  `
})
export class ShelfCatalogView {
  private readonly sections = liveQuery(
    () => ShelfSection.findAll({ where: appIs(this.app()), orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    ShelfSection
  );
  private readonly items = liveQuery(
    () => ShelfItem.findAll({ where: appIs(this.app()), orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    ShelfItem
  );
  protected readonly i18n = useShelfI18n();
  protected readonly rows = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    const items = this.items().filter(item => `${item.title} ${item.detail}`.toLocaleLowerCase().includes(query));
    return this.sections()
      .map(({ id, heading, ratio }) => ({ id, heading, ratio, items: items.filter(item => item.sectionId === id) }))
      .filter(row => row.items.length);
  });
  readonly app = input.required<ShelfAppId>();
  readonly query = input('');
  readonly showEmpty = input(true);
}
