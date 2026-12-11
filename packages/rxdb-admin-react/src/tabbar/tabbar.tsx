import { bindTabbarDrag, findMenuPath } from '@aiao/rxdb-admin';
import { Button } from '@ui-sdk/react/button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu';
import { History, Pin, X } from 'lucide-react';
import {
  useCallback,
  useState,
  type MouseEvent,
  type ReactElement,
  type KeyboardEvent as ReactKeyboardEvent,
  type WheelEvent
} from 'react';
import { useAdminShell, useAdminStore, useAdminText } from '../context.js';
import { interceptNavigation } from '../layout/menu-tree.js';
import { MENU_CONTENT_CLASS, MENU_ITEM_CLASS } from '../menu-styles.js';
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
    <Menu>
      <MenuTrigger
        className='btn btn-ghost btn-xs btn-square shrink-0'
        aria-label={t('tabbar.history')}
        data-testid='admin-tab-history'
      >
        <History size={14} />
      </MenuTrigger>
      <MenuContent align='end' className={`${MENU_CONTENT_CLASS} max-h-72 w-56 overflow-y-auto`}>
        {titled.map(tab => (
          <MenuItem
            key={tab.key}
            value={tab.key}
            className={MENU_ITEM_CLASS}
            render={
              <a href={tab.url} onClick={event => interceptNavigation(event, () => shell.activateTab(tab.key))} />
            }
          >
            {tab.title}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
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
  const bindScroller = useCallback(
    (list: HTMLUListElement | null) => (list ? bindTabbarDrag(list, shell.tabs, shell.preferences) : undefined),
    [shell]
  );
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

  const onAuxClick = (event: MouseEvent, key: string, pinned: boolean): void => {
    if (event.button === 1 && tabbar.middleClickToClose && !pinned) {
      event.preventDefault();
      shell.closeTab(key);
    }
  };

  const onWheel = (event: WheelEvent<HTMLUListElement>): void => {
    if (tabbar.wheelable) event.currentTarget.scrollBy?.({ left: event.deltaY });
  };

  return (
    <nav
      className='admin-tabbar'
      data-style={tabbar.styleType}
      aria-label={t('tabbar.label')}
      data-testid='admin-tabbar'
    >
      <ul ref={bindScroller} className='admin-tabbar-scroll' onWheel={onWheel}>
        {tabs.map((tab, index) => {
          const active = tab.key === activeKey;
          const icon = findMenuPath(menu, tab.url).at(-1)?.icon;
          return (
            <li
              key={tab.key}
              className='admin-tab'
              data-active={active}
              data-pinned={tab.pinned}
              data-testid='admin-tab'
              draggable={tabbar.draggable}
              onContextMenu={event => {
                event.preventDefault();
                openMenu(tab.key, event.clientX, event.clientY);
              }}
              onMouseDown={event => event.button === 1 && tabbar.middleClickToClose && event.preventDefault()}
              onAuxClick={event => onAuxClick(event, tab.key, tab.pinned)}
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
                <Button
                  type='button'
                  className='admin-tab-close'
                  aria-label={`${t('tabbar.close')}：${tab.title}`}
                  data-testid='admin-tab-close'
                  onClick={() => shell.closeTab(tab.key)}
                >
                  <X size={12} />
                </Button>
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
