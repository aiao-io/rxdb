import { getEntityMetadata } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { buildFormFields } from '@aiao/rxdb-model';
import { openEntityCreateDialog } from '@aiao/rxdb-model-angular';
import { Dialog } from '@angular/cdk/dialog';
import { Component, inject, input } from '@angular/core';
import { Button } from '@ui-sdk/angular/button';
import { AssetCategory } from '../entities/asset-entities';

@Component({
  selector: 'app-asset-category-create',
  host: { class: 'shrink-0' },
  imports: [Button],
  template: `
    <button class="btn btn-outline shrink-0 whitespace-nowrap" (action)="open()" uiButton>
      {{ t('asset.category.create') }}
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
