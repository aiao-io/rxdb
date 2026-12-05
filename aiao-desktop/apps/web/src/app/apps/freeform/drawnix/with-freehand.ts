import { buildClipboardData, insertClipboardData } from '@plait/common';
import {
  RectangleClient,
  WritableClipboardType,
  addOrCreateClipboardContext,
  getSelectedElements,
  type PlaitBoard,
  type PlaitOptionsBoard,
  type Point
} from '@plait/core';
import { WithDrawPluginKey, getHitDrawElement, isRectangleHitRotatedPoints, type WithDrawOptions } from '@plait/draw';

import { FREEHAND_TYPE, FreehandElement, hitFreehand, isFreehand } from './freehand';
import { withFreehandPointer } from './freehand-pointer';

/** 改编自 Drawnix 的手绘插件，保留笔迹格式、选区和剪贴板行为。 */
export function withFreehand(board: PlaitBoard, color: () => string | null): PlaitBoard {
  const { drawElement, getRectangle, isHit, isRectangleHit, getOneHitElement, isMovable, isAlign } = board;
  board.drawElement = context => (isFreehand(context.element) ? FreehandElement : drawElement(context));
  board.getRectangle = element =>
    isFreehand(element) ? RectangleClient.getRectangleByPoints(element.points) : getRectangle(element);
  board.isHit = (element, point, strict) =>
    isFreehand(element) ? hitFreehand(board, element, point) : isHit(element, point, strict);
  board.isRectangleHit = (element, selection) => {
    if (!isFreehand(element)) return isRectangleHit(element, selection);
    const rectangle = RectangleClient.getRectangleByPoints([selection.anchor, selection.focus]);
    return isRectangleHitRotatedPoints(rectangle, element.points, element.angle);
  };
  board.getOneHitElement = (elements, point) => {
    return elements.every(isFreehand) ? getHitDrawElement(board, elements, point) : getOneHitElement(elements, point);
  };
  board.isMovable = element => isFreehand(element) || isMovable(element);
  board.isAlign = element => isFreehand(element) || isAlign(element);
  (board as PlaitOptionsBoard).setPluginOptions<WithDrawOptions>(WithDrawPluginKey, {
    customGeometryTypes: [FREEHAND_TYPE]
  });
  return withFreehandPointer(withFreehandClipboard(board), color);
}

function withFreehandClipboard(board: PlaitBoard): PlaitBoard {
  const { getDeletedFragment, buildFragment, insertFragment } = board;
  const selected = () => getSelectedElements(board).filter(isFreehand);
  board.getDeletedFragment = data => getDeletedFragment([...data, ...selected()]);
  board.buildFragment = (context, rectangle, operation, origin) => {
    const ink = selected();
    if (!ink.length) return buildFragment(context, rectangle, operation, origin);
    const topLeft: Point = rectangle ? [rectangle.x, rectangle.y] : [0, 0];
    const elements = buildClipboardData(board, ink, topLeft);
    return buildFragment(
      addOrCreateClipboardContext(context, { type: WritableClipboardType.elements, text: '', elements }),
      rectangle,
      operation,
      origin
    );
  };
  board.insertFragment = (data, point, operation) => {
    const ink = data?.elements?.filter(isFreehand);
    if (ink?.length) insertClipboardData(board, ink, point);
    insertFragment(data, point, operation);
  };
  return board;
}
