import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';

import { DESKTOP_WIDGET_DEFS, DesktopWidgetId, DesktopWidgets } from '../../services/desktop-widgets';
import { desktopIconImage } from '../../shared/icon';
import { WIDGET_PREVIEWS, WidgetPreview } from './widget-preview';

const normalize = (text: string): string => text.normalize('NFKC').trim().toLowerCase();

/** 桌面小组件图库。预览与桌面槽位共用注册表和已添加状态。 */
@Component({
  selector: 'app-widget-gallery',
  imports: [WidgetPreview],
  templateUrl: './widget-gallery.html',
  styleUrl: './widget-gallery.scss'
})
export class WidgetGallery {
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly results = viewChild.required<ElementRef<HTMLElement>>('results');
  protected readonly widgets = inject(DesktopWidgets);
  protected readonly i18n = useI18n();
  protected readonly defs = DESKTOP_WIDGET_DEFS;
  protected readonly previewInfo = WIDGET_PREVIEWS;
  protected readonly imageOf = desktopIconImage;
  protected readonly query = signal('');
  protected readonly category = signal<DesktopWidgetId | null>(null);
  protected readonly matching = computed(() => {
    const query = normalize(this.query());
    const collator = new Intl.Collator(this.i18n.locale());
    return this.defs
      .map(def => ({ ...def, name: this.i18n.t(def.labelKey) }))
      .filter(def => [def.id, def.name, this.i18n.t(this.previewInfo[def.id].name)].some(term => normalize(term).includes(query)))
      .sort((a, b) => collator.compare(a.name, b.name));
  });
  protected readonly visible = computed(() => {
    const category = this.category();
    return this.matching().filter(def => category === null || def.id === category);
  });
  protected readonly showSuggestions = computed(() => this.category() === null && !normalize(this.query()));

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const document = host.ownerDocument;
      const active = document.activeElement;
      const opener = active instanceof HTMLElement && active !== document.body ? active : host.closest<HTMLElement>('#desktop');
      this.search().nativeElement.focus({ preventScroll: true });
      destroyRef.onDestroy(() => {
        const focused = document.activeElement;
        if ((focused === document.body || host.contains(focused)) && opener?.isConnected) opener.focus({ preventScroll: true });
      });
    });
  }

  protected select(id: DesktopWidgetId | null): void {
    this.category.set(id);
    this.results().nativeElement.scrollTop = 0;
  }

  protected filter(query: string): void {
    this.query.set(query);
    this.select(null);
  }

  protected clear(): void {
    this.filter('');
    this.search().nativeElement.focus();
  }
}
