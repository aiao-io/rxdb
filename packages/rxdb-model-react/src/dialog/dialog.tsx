import { DialogBackdrop, DialogContent, Dialog as SdkDialog } from '@ui-sdk/react/dialog';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type JSX,
  type ReactNode,
  type RefObject
} from 'react';
import './dialog.css';

/**
 * 对话框上下文。
 *
 * @remarks
 * `EntityDialog` 据此感知「是否在对话框内」（决定标题栏 / 缩放手柄 / 全屏按钮是否渲染），
 * 并通过 {@link DialogContextValue.close} 以 `'saved'` 等结果关闭对话框 ——
 * 与 Angular 侧 `DialogRef.close(result)` 的语义一致。
 */
export interface DialogContextValue {
  /** 对话框面板元素（全屏切换 / 拖拽 / 缩放直接写其内联样式，对应 CDK 的 `.cdk-overlay-pane`）。 */
  readonly paneRef: RefObject<HTMLDivElement | null>;
  /** 关闭对话框，携带可选结果（如 `'saved'`）。 */
  close: (result?: unknown) => void;
}

/** 对话框上下文（`Dialog` 内部提供；对话框外为 `null`）。 */
export const DialogContext = createContext<DialogContextValue | null>(null);

/** 读取最近的 {@link DialogContext}；不在对话框内时返回 `null`。 */
export const useDialogContext = (): DialogContextValue | null => useContext(DialogContext);

/** {@link Dialog} 的 props。 */
export interface DialogProps {
  /** 对话框是否打开；`false` 时不渲染任何内容。 */
  open: boolean;
  /** 关闭回调：Escape / 遮罩点击 / 内容方 `close(result)` 三条路径都会走到这里。 */
  onClose: (result?: unknown) => void;
  /** 对话框内容。 */
  children: ReactNode;
  /** 面板宽度（如 `'720px'`）。 */
  width?: string;
  /** 面板最小宽度（如 `'400px'`）。 */
  minWidth?: string;
  /** 面板高度（如 `'80vh'`）。 */
  height?: string;
  /** 面板最小高度（如 `'300px'`）。 */
  minHeight?: string;
  /** 面板附加类名（对应 Angular 的 `panelClass`）。 */
  className?: string;
}

/** 实体弹层的开关与焦点由 UI SDK 管理，内容方仍可按结果关闭。 */
export function Dialog({
  open,
  onClose,
  children,
  width,
  minWidth,
  height,
  minHeight,
  className
}: DialogProps): JSX.Element {
  const paneRef = useRef<HTMLDivElement>(null);
  const context = useMemo<DialogContextValue>(() => ({ paneRef, close: onClose }), [onClose]);
  const setPane = useCallback((pane: HTMLDivElement | null) => {
    paneRef.current = pane;
    if (!pane) return;
    requestAnimationFrame(() => {
      if (!pane.isConnected) return;
      const { left, top } = pane.getBoundingClientRect();
      pane.style.left = `${left}px`;
      pane.style.top = `${top}px`;
      pane.style.translate = 'none';
    });
  }, []);

  return (
    <SdkDialog
      open={open}
      onOpenChange={next => {
        if (!next) onClose();
      }}
    >
      <DialogBackdrop className='rxdb-dialog-backdrop' />
      <DialogContent
        ref={setPane}
        initialFocus='content'
        className={['rxdb-dialog-pane', className].filter(Boolean).join(' ')}
        style={{ width, minWidth, height, minHeight }}
      >
        <DialogContext.Provider value={context}>{children}</DialogContext.Provider>
      </DialogContent>
    </SdkDialog>
  );
}
