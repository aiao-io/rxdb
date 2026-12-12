import { PlaitPointerType } from '@plait/core';
import { ArrowLineShape, BasicShapes } from '@plait/draw';
import { MindPointerType } from '@plait/mind';

import { ERASER, PEN } from './drawnix/freehand';

export const FREEFORM_TOOL_SHORTCUTS = {
  v: { label: 'apps.freeform.select', pointer: PlaitPointerType.selection },
  h: { label: 'apps.freeform.hand', pointer: PlaitPointerType.hand },
  p: { label: 'apps.freeform.draw', pointer: PEN },
  e: { label: 'apps.freeform.eraser', pointer: ERASER },
  t: { label: 'apps.freeform.insertText', pointer: BasicShapes.text },
  r: { label: 'apps.freeform.rectangle', pointer: BasicShapes.rectangle },
  o: { label: 'apps.freeform.ellipse', pointer: BasicShapes.ellipse },
  a: { label: 'apps.freeform.connectors', pointer: ArrowLineShape.straight },
  m: { label: 'apps.freeform.insertMindMap', pointer: MindPointerType.mind }
} as const;

export const FREEFORM_EDIT_SHORTCUTS = {
  newBoard: { label: 'apps.freeform.newBoard', keys: '⌘N / Ctrl+N' },
  undo: { label: 'shell.menu.undo', keys: '⌘Z / Ctrl+Z' },
  redo: { label: 'shell.menu.redo', keys: '⇧⌘Z / Ctrl+Y / Ctrl+Shift+Z' },
  selectAll: { label: 'shell.menu.selectAll', keys: '⌘A / Ctrl+A' },
  delete: { label: 'apps.freeform.deleteSelection', keys: 'Delete / Backspace' }
} as const;
