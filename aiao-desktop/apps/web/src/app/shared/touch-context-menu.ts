export interface TouchContextMenuRequest {
  readonly kind: 'touch';
  readonly target: Element;
  readonly currentTarget: HTMLElement;
  readonly clientX: number;
  readonly clientY: number;
}

export type ContextMenuRequest = MouseEvent | TouchContextMenuRequest;

const HOLD_MS = 500;
const MOVE_LIMIT = 10;
const RELEASE_MS = 500;
const pendingGestures = new WeakMap<Document, () => void>();

export function cancelPendingTouchContextMenu(document: Document): void {
  pendingGestures.get(document)?.();
}

export function watchTouchContextMenu(
  event: PointerEvent,
  anchor: HTMLElement,
  open: (request: TouchContextMenuRequest) => void
): () => void {
  const document = anchor.ownerDocument;
  const { clientX, clientY, pointerId } = event;
  const target = event.target as Element;
  const controller = new AbortController();
  const { signal } = controller;
  const capture = { capture: true, signal };
  let opened = false;
  let released = false;
  let releaseX = clientX;
  let releaseY = clientY;
  let releaseTimer: ReturnType<typeof setTimeout> | undefined;

  const stop = (): void => controller.abort();
  const cancel = (): void => {
    if (!opened) stop();
  };
  const belongsToGesture = (mouse: MouseEvent): boolean => {
    if ('pointerType' in mouse && 'pointerId' in mouse && mouse.pointerType) {
      return mouse.pointerType === 'touch' && mouse.pointerId === pointerId;
    }
    return (
      (mouse.type === 'contextmenu' || mouse.detail > 0) &&
      Math.hypot(mouse.clientX - releaseX, mouse.clientY - releaseY) < MOVE_LIMIT
    );
  };
  const suppress = (input: Event): void => {
    input.preventDefault();
    input.stopImmediatePropagation();
  };
  const release = (pointer: PointerEvent): void => {
    if (pointer.pointerId !== pointerId || released) return;
    if (!opened) {
      stop();
      return;
    }
    released = true;
    releaseX = pointer.clientX;
    releaseY = pointer.clientY;
    releaseTimer = setTimeout(stop, RELEASE_MS);
  };

  cancelPendingTouchContextMenu(document);
  pendingGestures.set(document, cancel);
  const hold = setTimeout(() => {
    if (!anchor.isConnected) {
      stop();
      return;
    }
    opened = true;
    open({ kind: 'touch', target, currentTarget: anchor, clientX, clientY });
  }, HOLD_MS);
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(hold);
      clearTimeout(releaseTimer);
      if (pendingGestures.get(document) === cancel) pendingGestures.delete(document);
    },
    { once: true }
  );

  document.addEventListener(
    'pointermove',
    pointer => {
      if (pointer.pointerId !== pointerId || released) return;
      if (opened) suppress(pointer);
      else if (Math.hypot(pointer.clientX - clientX, pointer.clientY - clientY) >= MOVE_LIMIT) stop();
    },
    capture
  );
  document.addEventListener(
    'pointerdown',
    () => {
      if (!opened || released) stop();
    },
    capture
  );
  document.addEventListener('pointerup', release, capture);
  document.addEventListener('pointercancel', release, capture);
  document.addEventListener(
    'lostpointercapture',
    pointer => {
      if (pointer.pointerId === pointerId) cancel();
    },
    capture
  );
  document.addEventListener('scroll', cancel, capture);
  document.addEventListener('dragstart', cancel, capture);
  document.addEventListener(
    'touchmove',
    touch => {
      if (opened && !released && touch.touches.length === 1) suppress(touch);
    },
    { ...capture, passive: false }
  );
  document.addEventListener(
    'contextmenu',
    mouse => {
      if (belongsToGesture(mouse)) suppress(mouse);
    },
    capture
  );
  const suppressReleaseClick = (mouse: MouseEvent): void => {
    if (opened && belongsToGesture(mouse)) suppress(mouse);
  };
  document.addEventListener('mousedown', suppressReleaseClick, capture);
  document.addEventListener('click', suppressReleaseClick, capture);
  return stop;
}
