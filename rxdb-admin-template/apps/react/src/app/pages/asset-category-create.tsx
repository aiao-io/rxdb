import { getEntityMetadata } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-react';
import { buildFormFields } from '@aiao/rxdb-model';
import { EntityCreateDialog } from '@aiao/rxdb-model-react';
import { Button } from '@ui-sdk/react/button';
import { useState } from 'react';
import { AssetCategory } from '../entities/asset-entities';

const metadata = getEntityMetadata(AssetCategory);
const formFields = buildFormFields(metadata, 'create');

export function AssetCategoryCreate({ select }: { select: (id: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button className='btn btn-outline shrink-0 whitespace-nowrap' onClick={() => setOpen(true)}>
        {t('asset.category.create')}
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
