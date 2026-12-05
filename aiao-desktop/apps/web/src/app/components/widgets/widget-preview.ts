import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, input } from '@angular/core';

import { monthCells, weekOf } from '../../apps/calendar/calendar-model';
import { DesktopWidgetDef, DesktopWidgetId, DesktopWidgets } from '../../services/desktop-widgets';
import { desktopIconImage } from '../../shared/icon';
import { Sparkline } from '../../shared/status-glyphs';

export const WIDGET_DRAG_TYPE = 'application/x-aiao-desktop-widget';

export const WIDGET_PREVIEWS = {
  calendar: { name: 'shell.widgets.calendarPreview', description: 'shell.widgets.calendarDescription' },
  weather: { name: 'shell.widgets.weatherPreview', description: 'shell.widgets.weatherDescription' },
  stocks: { name: 'shell.widgets.stocksPreview', description: 'shell.widgets.stocksDescription' }
} satisfies Record<DesktopWidgetId, { name: string; description: string }>;

/** 图库的静态预览。只在桌面实例里读取行情、日程和天气。 */
@Component({
  selector: 'app-widget-preview',
  imports: [Sparkline],
  templateUrl: './widget-preview.html',
  styleUrl: './widget-preview.scss',
  host: { '[class.wide]': "def().id === 'weather'" }
})
export class WidgetPreview {
  private readonly widgets = inject(DesktopWidgets);
  protected readonly i18n = useI18n();
  protected readonly added = computed(() => this.widgets.ids().includes(this.def().id));
  protected readonly info = computed(() => WIDGET_PREVIEWS[this.def().id]);
  protected readonly imageOf = desktopIconImage;
  protected readonly today = new Date();
  protected readonly weekdays = weekOf(this.today.getFullYear(), this.today.getMonth(), this.today.getDate());
  protected readonly dates = monthCells(this.today.getFullYear(), this.today.getMonth());
  protected readonly hours = [
    { hour: 11, temp: 64, icon: 'g-cloud' },
    { hour: 12, temp: 65, icon: 'g-cloud' },
    { hour: 13, temp: 65, icon: 'g-suncloud' },
    { hour: 14, temp: 66, icon: 'g-suncloud' },
    { hour: 15, temp: 65, icon: 'g-sun' },
    { hour: 16, temp: 64, icon: 'g-sun' }
  ];

  readonly def = input.required<DesktopWidgetDef>();
  readonly caption = input(false);

  protected hourLabel(hour: number): string {
    return this.i18n.formatDate(new Date(Date.UTC(2000, 0, 1, hour)), { hour: 'numeric', timeZone: 'UTC' });
  }

  protected add(): void {
    if (!this.added()) this.widgets.add(this.def().id);
  }

  protected drag(event: DragEvent, tile: HTMLElement): void {
    const transfer = event.dataTransfer;
    if (!transfer || this.added()) {
      event.preventDefault();
      return;
    }
    transfer.effectAllowed = 'copy';
    transfer.setData(WIDGET_DRAG_TYPE, this.def().id);
    const { left, top } = tile.getBoundingClientRect();
    transfer.setDragImage(tile, event.clientX - left, event.clientY - top);
    event.stopPropagation();
  }
}
