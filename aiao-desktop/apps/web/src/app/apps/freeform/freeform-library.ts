import type { UUID } from '@aiao/rxdb';
import { Injectable, inject } from '@angular/core';
import type { PlaitElement } from '@plait/core';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS } from '../../data/live-query';
import { FreeformBoard, FreeformStroke } from './freeform.entities';

const FIRST_BOARD_ID = '92f5a20c-5504-423c-852b-e5b9ea22ce07' as UUID;

/** 将旧画布的 CSS 像素和笔色转换为 Drawnix 的手绘对象。 */
export function legacyFreehand(stroke: FreeformStroke): PlaitElement {
  return {
    id: stroke.id,
    type: 'freehand',
    shape: 'feltTipPen',
    points: stroke.points.map(([x, y]) => [x, y]),
    strokeColor: stroke.color,
    strokeWidth: 3
  };
}

@Injectable()
export class FreeformLibrary {
  private readonly data = inject(DesktopData);

  /** 按固定 ID 迁移一次。写入新画板和移除旧笔迹在同一事务内完成。 */
  openFirst(): Promise<FreeformBoard> {
    return this.data.transaction(async executor => {
      const repository = executor.getRepository(FreeformBoard);
      const [first] = await repository.find({
        where: { combinator: 'and', rules: [{ field: 'id', operator: '=', value: FIRST_BOARD_ID }] },
        limit: 1
      });
      if (first) return first;
      const legacy = executor.getRepository(FreeformStroke);
      const strokes = await legacy.find({
        where: ALL_ROWS,
        orderBy: [{ field: 'createdAt', sort: 'asc' }]
      });
      const board = await repository.create(
        this.data.instantiate(FreeformBoard, {
          id: FIRST_BOARD_ID,
          title: '',
          favorite: false,
          elements: strokes.filter(stroke => stroke.points.length >= 2).map(legacyFreehand)
        })
      );
      for (const stroke of strokes) await legacy.remove(stroke);
      return board;
    });
  }

  async create(): Promise<FreeformBoard> {
    const repository = await this.data.repository(FreeformBoard);
    return repository.create(this.data.instantiate(FreeformBoard, { title: '', favorite: false, elements: [] }));
  }

  async update(
    board: FreeformBoard,
    patch: Partial<Pick<FreeformBoard, 'title' | 'favorite' | 'elements'>>
  ): Promise<FreeformBoard> {
    return (await this.data.repository(FreeformBoard)).update(board, patch);
  }
}
