import { getEntityMetadata } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-react';
import { buildFormFields } from '@aiao/rxdb-model';
import { EntityCreateDialog } from '@aiao/rxdb-model-react';
import { Button } from '@ui-sdk/react/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AssetCategory } from '../entities/asset-entities';

const metadata = getEntityMetadata(AssetCategory);
const formFields = buildFormFields(metadata, 'create');

export function AssetCategoryCreate({ select }: { select: (id: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const label = t('asset.category.create');

  return (
    <>
      <Button
        aria-label={label}
        className='btn btn-outline btn-square shrink-0'
        onClick={() => setOpen(true)}
        title={label}
      >
        <Plus aria-hidden='true' size={16} />
      </Button>
      {open && (
        <EntityCreateDialog
          metadata={metadata}
          formFields={formFields}
          onClose={() => setOpen(false)}
          onFormCreated={select}
        />
      )}
    </>
  );
}
