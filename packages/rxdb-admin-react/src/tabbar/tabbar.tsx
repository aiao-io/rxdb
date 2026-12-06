import { findMenuPath } from '@aiao/rxdb-admin';
import { History, Pin, X } from 'lucide-react';
import {
  useCallback,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
  type ReactElement,
  type KeyboardEvent as ReactKeyboardEvent,
  type WheelEvent
} from 'react';
import { useAdminShell, useAdminStore, useAdminText } from '../context.js';
import { interceptNavigation } from '../layout/menu-tree.js';
import { TabContextMenu, type TabMenuAnchor } from './tab-context-menu.js';

function HistoryMenu(): ReactElement | null {
  const shell = useAdminShell();
  const t = useAdminText();
  const { tabs, history } = useAdminStore(shell.tabs);
  const titled = history.flatMap(key => {
    const tab = tabs.find(candidate => candidate.key === key);
    return tab ? [tab] : [];
  });
  if (titled.length === 0) return null;
  return (
    <div className='dropdown dropdown-end shrink-0'>
      <button
        type='button'
        tabIndex={0}
        className='btn btn-ghost btn-xs btn-square'
        aria-label={t('tabbar.history')}
        aria-haspopup='menu'
        data-testid='admin-tab-history'
      >
        <History size={14} />
      </button>
      <ul
        tabIndex={0}
        className='dropdown-content menu menu-sm bg-base-100 rounded-box z-50 max-h-72 w-56 overflow-y-auto p-1 shadow'
      >
        {titled.map(tab => (
          <li key={tab.key}>
            <a href={tab.url} onClick={event => interceptNavigation(event, () => shell.activateTab(tab.key))}>
              {tab.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

type TabDrag = {
  key: string;
  from: number;
  pinned: boolean;
  tabs: readonly { key: string; pinned: boolean }[];
  positions: readonly { center: number; width: number }[];
  direction: number;
  gap: number;
};

function tabShift(drag: TabDrag, index: number, to: number): number {
  const { from, positions, direction, gap } = drag;
  if (from === to || index < Math.min(from, to) || index > Math.max(from, to)) return 0;
  const step = Math.sign(to - from);
  const width = positions[from].width;
  if (index !== from) return -step * direction * (width + gap);
  const target = positions[to];
  return target.center - positions[from].center + (step * direction * (target.width - width)) / 2;
}

/**
 * 页签栏：多页签、固定、拖拽 / 键盘排序、右键菜单、中键关闭、滚轮横向滚动。
 * @returns 页签栏元素；偏好关闭或还没有页签时为空。
 */
export function Tabbar(): ReactElement | null {
  const shell = useAdminShell();
  const t = useAdminText();
  const layout = useAdminStore(shell.layout);
  const { tabbar } = useAdminStore(shell.preferences);
  const { tabs, activeKey } = useAdminStore(shell.tabs);
  const menu = useAdminStore(shell.menu);
  const [anchor, setAnchor] = useState<TabMenuAnchor | null>(null);
  const [drag, setDrag] = useState<TabDrag | null>(null);
  const [targetIndex, setTargetIndex] = useState(0);
  const scroller = useRef<HTMLUListElement>(null);
  const closeMenu = useCallback(() => setAnchor(null), []);

  if (!layout.showTabbar || tabs.length === 0) return null;

  const move = (key: string, toIndex: number): void => shell.tabs.reorder(key, toIndex);
  const openMenu = (key: string, x: number, y: number): void => setAnchor({ key, x, y });

  const onKeyDown = (event: ReactKeyboardEvent<HTMLAnchorElement>, key: string, index: number): void => {
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect();
      openMenu(key, box.left, box.bottom);
    } else if (tabbar.draggable && event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      move(key, index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  };

  const dragActive = drag && tabbar.draggable && drag.tabs === tabs ? drag : null;
  const startDrag = (event: DragEvent<HTMLLIElement>, index: number): void => {
    const list = scroller.current;
    if (!tabbar.draggable || !list) return;
    event.dataTransfer?.setData('text/plain', tabs[index].key);
    const style = getComputedStyle(list);
    const positions = Array.from(list.children, child => {
      const rect = child.getBoundingClientRect();
      return { center: rect.left + rect.width / 2 + list.scrollLeft, width: rect.width };
    });
    setTargetIndex(index);
    setDrag({
      key: tabs[index].key,
      pinned: tabs[index].pinned,
      from: index,
      tabs,
      positions,
      direction: style.direction === 'rtl' ? -1 : 1,
      gap: Number.parseFloat(style.columnGap) || 0
    });
  };

  const onDragOver = (event: DragEvent<HTMLUListElement>): void => {
    if (!dragActive) return;
    event.preventDefault();
    const { direction, positions, from, pinned } = dragActive;
    const x = (event.clientX + event.currentTarget.scrollLeft) * direction;
    let to = from;
    positions.forEach(({ center }, index) => {
      if (tabs[index].pinned !== pinned) return;
      if (index < from && x <= center * direction) to = Math.min(to, index);
      if (index > from && x >= center * direction) to = Math.max(to, index);
    });
    setTargetIndex(to);
  };

  const onDrop = (event: DragEvent): void => {
    if (!dragActive) return;
    event.preventDefault();
    move(dragActive.key, targetIndex);
    setDrag(null);
  };

  const onAuxClick = (event: MouseEvent, key: string, pinned: boolean): void => {
    if (event.button === 1 && tabbar.middleClickToClose && !pinned) {
      event.preventDefault();
      shell.closeTab(key);
    }
  };

  const onWheel = (event: WheelEvent<HTMLUListElement>): void => {
    if (tabbar.wheelable) scroller.current?.scrollBy?.({ left: event.deltaY });
  };

  return (
    <nav
      className='admin-tabbar'
      data-style={tabbar.styleType}
      aria-label={t('tabbar.label')}
      data-testid='admin-tabbar'
    >
      <ul ref={scroller} className='admin-tabbar-scroll' onWheel={onWheel} onDragOver={onDragOver} onDrop={onDrop}>
        {tabs.map((tab, index) => {
          const active = tab.key === activeKey;
          const placeholder = dragActive?.key === tab.key;
          const icon = findMenuPath(menu, tab.url).at(-1)?.icon;
          return (
            <li
              key={tab.key}
              className='admin-tab data-[reorder-placeholder]:ring-primary/60 data-[reorder-placeholder]:ring-1 data-[reorder-placeholder]:ring-inset motion-safe:transition-[translate,background] motion-safe:duration-150 data-[reorder-placeholder]:[&>*]:opacity-0'
              style={
                dragActive ?
                  {
                    translate: `${tabShift(dragActive, index, targetIndex)}px`,
                    zIndex: placeholder ? 1 : undefined
                  }
                : undefined
              }
              data-active={active}
              data-pinned={tab.pinned}
              data-dragging={placeholder}
              data-reorder-placeholder={placeholder ? '' : undefined}
              data-testid='admin-tab'
              draggable={tabbar.draggable}
              onContextMenu={event => {
                event.preventDefault();
                openMenu(tab.key, event.clientX, event.clientY);
              }}
              onMouseDown={event => event.button === 1 && tabbar.middleClickToClose && event.preventDefault()}
              onAuxClick={event => onAuxClick(event, tab.key, tab.pinned)}
              onDragStart={event => startDrag(event, index)}
              onDragEnd={() => setDrag(null)}
            >
              <a
                className='admin-tab-title'
                href={tab.url}
                aria-current={active ? 'page' : undefined}
                title={tab.title}
                onClick={event => interceptNavigation(event, () => shell.activateTab(tab.key))}
                onKeyDown={event => onKeyDown(event, tab.key, index)}
              >
                {tab.pinned && <Pin size={12} aria-hidden='true' />}
                {tabbar.showIcon && icon}
                <span>{tab.title}</span>
              </a>
              {!tab.pinned && (
                <button
                  type='button'
                  className='admin-tab-close'
                  aria-label={`${t('tabbar.close')}：${tab.title}`}
                  data-testid='admin-tab-close'
                  onClick={() => shell.closeTab(tab.key)}
                >
                  <X size={12} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {tabbar.visitHistory && <HistoryMenu />}
      {anchor && <TabContextMenu anchor={anchor} onClose={closeMenu} />}
    </nav>
  );
}
