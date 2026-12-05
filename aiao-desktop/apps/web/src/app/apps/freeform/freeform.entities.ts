import { Entity, EntityBase, EntityType, PropertyType } from '@aiao/rxdb';
import type { PlaitElement } from '@plait/core';

/** 旧版无边记的本地笔迹。首次打开 Drawnix 画板时读取。 */
@Entity({
  name: 'FreeformStroke',
  tableName: 'freeform_stroke',
  namespace: 'desktop',
  properties: [
    { name: 'color', type: PropertyType.string, required: true },
    { name: 'points', type: PropertyType.json, required: true }
  ]
})
export class FreeformStroke extends EntityBase {
  /** 笔色，CSS 颜色值。 */
  declare color: string;
  /** 经过的点 `[x, y]`，至少两个。 */
  declare points: readonly (readonly [number, number])[];
}

/** 一个本地 Drawnix 画板。 */
@Entity({
  name: 'FreeformBoard',
  tableName: 'freeform_board',
  namespace: 'desktop',
  properties: [
    { name: 'title', type: PropertyType.string, required: true },
    { name: 'favorite', type: PropertyType.boolean, required: true },
    { name: 'elements', type: PropertyType.json, required: true }
  ]
})
export class FreeformBoard extends EntityBase {
  declare title: string;
  declare favorite: boolean;
  declare elements: PlaitElement[];
}

export const FREEFORM_ENTITIES: readonly EntityType[] = [FreeformStroke, FreeformBoard];
