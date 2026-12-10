/**
 * 停靠面板的焦点管理：打开时把焦点移进面板，关闭时还给打开前聚焦的元素。
 *
 * @remarks
 * 停靠的偏好面板是非模态的（不抢占页面、没有焦点陷阱），浏览器不会替它管理焦点；
 * 原生模态 `<dialog>` 的这两件事这里补上，键盘与读屏用户才不会在打开面板后仍停在顶栏的按钮上，
 * 关闭后也不会掉回页面开头。
 *
 * 解除时只在焦点还留在面板里（或面板已被移除、焦点落回 `body`）才还焦点：
 * 用户已经把焦点移到页面别处时不去抢。
 * @param panel - 面板元素。
 * @param target - 面板里接收焦点的元素（通常是带 `tabindex="-1"` 的标题）。
 * @returns 解除函数：关闭面板时调用，必要时还焦点。
 */
export function bindDockedPanelFocus(panel: HTMLElement, target: HTMLElement): () => void {
  const doc = panel.ownerDocument;
  const opener = doc.activeElement;
  target.focus({ preventScroll: true });
  return () => {
    const active = doc.activeElement;
    const abandoned = active === null || active === doc.body || panel.contains(active);
    const restorable = opener instanceof HTMLElement && opener !== doc.body && opener.isConnected;
    if (abandoned && restorable) opener.focus({ preventScroll: true });
  };
}
