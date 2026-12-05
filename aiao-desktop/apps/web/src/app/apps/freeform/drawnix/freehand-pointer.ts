import { isDrawingMode } from '@plait/common';
import {
  CoreTransforms,
  PlaitBoard,
  PlaitElement,
  Transforms,
  distanceBetweenPointAndPoint,
  idCreator,
  toHostPoint,
  toViewBoxPoint,
  type Point
} from '@plait/core';

import { ERASER, FREEHAND_TYPE, FreehandGenerator, PEN, hitFreehand, isFreehand, type Freehand } from './freehand';
import { FreehandSmoother } from './smoother';

interface Drawing {
  readonly tool: typeof PEN;
  readonly pointerId: number;
  readonly origin: Point;
  readonly element: Freehand;
}

interface Erasing {
  readonly tool: typeof ERASER;
  readonly pointerId: number;
  readonly marked: Set<Freehand>;
}

export function withFreehandPointer(board: PlaitBoard, color: () => string | null): PlaitBoard {
  const { pointerDown, pointerMove, pointerUp, pointerCancel, touchStart } = board;
  const smoother = new FreehandSmoother({ smoothing: 0.7, pressureSensitivity: 0.6 });
  const preview = new FreehandGenerator(board);
  let active: Drawing | Erasing | undefined;

  const toBoardPoint = ([x, y]: Point) => toViewBoxPoint(board, toHostPoint(board, x, y));
  const isTool = () => isDrawingMode(board) && PlaitBoard.isInPointer(board, [PEN, ERASER]);

  function eraseAt(gesture: Erasing, point: Point): void {
    for (const element of board.children.filter(isFreehand)) {
      if (gesture.marked.has(element) || !hitFreehand(board, element, point)) continue;
      gesture.marked.add(element);
      PlaitElement.getElementG(element).classList.add('ff-erasing');
    }
  }

  function finish(commit: boolean): void {
    if (!active) return;
    const gesture = active;
    active = undefined;
    if (gesture.tool === ERASER) {
      const marked = [...gesture.marked];
      for (const element of marked) PlaitElement.getElementG(element).classList.remove('ff-erasing');
      if (commit && marked.length) CoreTransforms.removeElements(board, marked);
      return;
    }
    preview.destroy();
    smoother.reset();
    if (commit && gesture.element.points.length > 1) {
      Transforms.insertNode(board, gesture.element, [board.children.length]);
    }
  }

  board.touchStart = event => {
    if (isTool() && event.touches.length === 1) event.preventDefault();
    else touchStart(event);
  };

  board.pointerDown = event => {
    if (!event.isPrimary) finish(false);
    if (!isTool() || !event.isPrimary || event.button !== 0 || PlaitBoard.isReadonly(board)) {
      pointerDown(event);
      return;
    }
    const origin: Point = [event.clientX, event.clientY];
    const pointerId = event.pointerId;
    PlaitBoard.getHost(board).setPointerCapture(pointerId);
    if (PlaitBoard.isPointer(board, ERASER)) {
      active = { tool: ERASER, pointerId, marked: new Set() };
      eraseAt(active, toBoardPoint(origin));
      return;
    }
    smoother.process(origin);
    const strokeColor = color();
    active = {
      tool: PEN,
      pointerId,
      origin,
      element: {
        id: idCreator(),
        type: FREEHAND_TYPE,
        shape: PEN,
        points: [toBoardPoint(origin)],
        ...(strokeColor ? { strokeColor } : {})
      }
    };
  };

  board.pointerMove = event => {
    if (!active || active.pointerId !== event.pointerId) {
      pointerMove(event);
      return;
    }
    const point: Point = [event.clientX, event.clientY];
    if (active.tool === ERASER) {
      eraseAt(active, toBoardPoint(point));
      return;
    }
    const smoothed = smoother.process(point);
    if (!smoothed) return;
    active.element.points.push(toBoardPoint(smoothed));
    preview.processDrawing(active.element, PlaitBoard.getElementTopHost(board));
  };

  board.pointerUp = event => {
    if (active?.pointerId !== event.pointerId) {
      pointerUp(event);
      return;
    }
    if (active.tool === PEN) {
      const { origin, element } = active;
      const nearStart = distanceBetweenPointAndPoint(...origin, event.clientX, event.clientY) < 8;
      if (nearStart && element.points.length > 2) element.points.push(element.points[0]);
    }
    finish(true);
  };

  board.pointerCancel = event => {
    if (active?.pointerId === event.pointerId) finish(false);
    pointerCancel(event);
  };
  return board;
}
