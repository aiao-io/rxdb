import { getEntityMetadata } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { buildFormFields } from '@aiao/rxdb-model';
import { openEntityCreateDialog } from '@aiao/rxdb-model-angular';
import { Dialog } from '@angular/cdk/dialog';
import { Component, inject, input } from '@angular/core';
import { LucidePlus } from '@lucide/angular';
import { Button } from '@ui-sdk/angular/button';
import { AssetCategory } from '../entities/asset-entities';

@Component({
  selector: 'app-asset-category-create',
  host: { class: 'shrink-0' },
  imports: [Button, LucidePlus],
  template: `
    @let label = t('asset.category.create');
    <button
      class="btn btn-outline btn-square shrink-0"
      [attr.aria-label]="label"
      [title]="label"
      (action)="open()"
      uiButton
    >
      <svg [size]="16" aria-hidden="true" lucidePlus></svg>
    </button>
  `
})
export class AssetCategoryCreateComponent {
  readonly #dialog = inject(Dialog);
  protected readonly t = useI18n().t;
  readonly select = input.required<(id: string) => void>();

  protected open(): void {
    const metadata = getEntityMetadata(AssetCategory);
    const dialog = openEntityCreateDialog(this.#dialog, {
      metadata,
      formFields: buildFormFields(metadata, 'create'),
      formData: {}
    });
    dialog.componentInstance?.formCreated.subscribe(id => this.select()(id));
  }
}
