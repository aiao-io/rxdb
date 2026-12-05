import type { RxDB, TransactionExecutor } from '@aiao/rxdb';

import type { DataSeed } from '../../data/seeds';
import { PHOTO_SEED_DATA, SUNFLOWER_PHOTO } from './photos-data';
import { PhotoAlbum, PhotoAsset } from './photos.entities';

const LEGACY_SUNFLOWER_URL =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Sunflower_macro_wide.jpg/500px-Sunflower_macro_wide.jpg';

/** 照片的初始数据：四十张维基共享资源的特色图片（顺序与原来一致），以及它们所在的相簿。 */
export const PHOTOS_SEED: DataSeed = {
  domain: 'photos',
  version: 2,
  async run(executor: TransactionExecutor, rxdb: RxDB): Promise<void> {
    const albums = executor.getRepository(PhotoAlbum);
    const assets = executor.getRepository(PhotoAsset);
    const { entityManager } = rxdb;
    for (const name of new Set(PHOTO_SEED_DATA.map(photo => photo.album)))
      await albums.create(entityManager.instantiate(PhotoAlbum, { name }));
    for (const [position, photo] of PHOTO_SEED_DATA.entries())
      await assets.create(
        entityManager.instantiate(PhotoAsset, {
          title: photo.title,
          place: photo.place,
          credit: photo.credit,
          album: photo.album,
          date: photo.date,
          thumb: photo.thumb,
          favourite: photo.fav,
          position
        })
      );
  },
  async migrate(executor: TransactionExecutor, fromVersion: number): Promise<void> {
    if (fromVersion !== 1) return;
    const { album, title, credit, date, thumb } = SUNFLOWER_PHOTO;
    const assets = executor.getRepository(PhotoAsset);
    const legacy = await assets.find({
      where: {
        combinator: 'and',
        rules: [
          { field: 'album', operator: '=', value: album },
          { field: 'thumb', operator: '=', value: LEGACY_SUNFLOWER_URL }
        ]
      }
    });
    for (const photo of legacy) await assets.update(photo, { title, credit, date, thumb });
  }
};
