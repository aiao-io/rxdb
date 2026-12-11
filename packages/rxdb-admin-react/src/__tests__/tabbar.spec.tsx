import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from './test-utils.js';

afterEach(cleanup);

const open = (shell: ReturnType<typeof mount>['shell'], ...urls: string[]): void => {
  act(() => {
    for (const url of urls) shell.syncRoute(url);
  });
};

const tabs = () => screen.getAllByTestId('admin-tab');
const titles = () => tabs().map(tab => tab.textContent);

describe('Tabbar', () => {
  it('进入页面即出现页签；当前页签 aria-current', () => {
    mount();
    expect(titles()).toEqual(['资产']);
    expect(within(tabs()[0]).getByRole('link', { name: '资产' }).getAttribute('aria-current')).toBe('page');
  });

  it('偏好关闭页签栏时不渲染', () => {
    mount({ defaults: { tabbar: { enable: false } } });
    expect(screen.queryByTestId('admin-tabbar')).toBeNull();
  });

  it('点击页签跳转；关闭按钮移除页签并跳到最近访问的页签', () => {
    const { shell, navigated } = mount();
    open(shell, '/search');
    expect(titles()).toEqual(['资产', '搜索']);
    fireEvent.click(within(tabs()[0]).getByRole('link'));
    expect(navigated).toEqual(['/entities/assets/Asset']);
    fireEvent.click(within(tabs()[1]).getByTestId('admin-tab-close'));
    expect(titles()).toEqual(['资产']);
  });

  it('关闭按钮的可访问名称带页签标题', () => {
    mount();
    expect(screen.getByTestId('admin-tab-close').getAttribute('aria-label')).toBe('移除页签：资产');
  });

  it('中键关闭（偏好开启时）；固定页签不可关闭', () => {
    const { shell } = mount();
    open(shell, '/search');
    fireEvent.mouseDown(tabs()[1], { button: 1 });
    expect(fireEvent(tabs()[1], new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }))).toBe(
      false
    );
    expect(titles()).toEqual(['资产']);
    act(() => shell.tabs.togglePin('/entities/assets/Asset'));
    fireEvent(tabs()[0], new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }));
    expect(titles()).toEqual(['资产']);
    expect(screen.queryByTestId('admin-tab-close')).toBeNull();
  });

  it('关闭中键关闭偏好后中键无效', () => {
    const { shell } = mount({ defaults: { tabbar: { middleClickToClose: false } } });
    open(shell, '/search');
    fireEvent(tabs()[1], new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }));
    expect(titles()).toEqual(['资产', '搜索']);
  });

  describe('右键菜单', () => {
    const openMenu = (index: number) => fireEvent.contextMenu(tabs()[index], { clientX: 40, clientY: 40 });

    it('展示 9 项，固定后「关闭」禁用', () => {
      const { shell } = mount();
      open(shell, '/search');
      openMenu(1);
      const menu = screen.getByTestId('admin-tab-menu');
      expect(within(menu).getAllByRole('menuitem')).toHaveLength(9);
      fireEvent.click(screen.getByTestId('admin-tab-menu-pin'));
      expect(shell.tabs.value.tabs[0].pinned).toBe(true);
      expect(screen.queryByTestId('admin-tab-menu')).toBeNull();
      openMenu(0);
      expect(screen.getByTestId('admin-tab-menu-close').getAttribute('aria-disabled')).toBe('true');
      expect(screen.getByTestId('admin-tab-menu-pin').textContent).toBe('取消固定');
    });

    it('关闭其他 / 左侧 / 右侧 / 全部', () => {
      const { shell } = mount();
      open(shell, '/entities/assets/AssetCategory', '/search');
      openMenu(1);
      fireEvent.click(screen.getByTestId('admin-tab-menu-closeLeft'));
      expect(titles()).toEqual(['资产分类', '搜索']);
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-closeRight'));
      expect(titles()).toEqual(['资产分类']);
      open(shell, '/search');
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-closeOthers'));
      expect(titles()).toEqual(['资产分类']);
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-closeAll'));
      expect(screen.queryByTestId('admin-tabbar')).toBeNull();
    });

    it('没有可关闭的目标时对应项禁用', () => {
      mount();
      openMenu(0);
      for (const id of ['closeLeft', 'closeRight', 'closeOthers']) {
        expect(screen.getByTestId(`admin-tab-menu-${id}`).getAttribute('aria-disabled')).toBe('true');
      }
    });

    it('新窗口打开、内容最大化与还原', () => {
      const { shell, fakeWindow } = mount();
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-openNew'));
      expect(fakeWindow.opened).toEqual(['/entities/assets/Asset']);
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-maximize'));
      expect(shell.ui.value.maximized).toBe(true);
      expect(screen.getByTestId('admin-tabbar')).toBeTruthy();
      openMenu(0);
      expect(screen.getByTestId('admin-tab-menu-maximize').textContent).toBe('还原');
    });

    it('偏好关闭最大化项后菜单只有 8 项', () => {
      mount({ defaults: { tabbar: { showMaximize: false } } });
      openMenu(0);
      expect(within(screen.getByTestId('admin-tab-menu')).getAllByRole('menuitem')).toHaveLength(8);
    });

    it('刷新此页递增刷新计数', () => {
      const { shell } = mount();
      openMenu(0);
      fireEvent.click(screen.getByTestId('admin-tab-menu-reload'));
      expect(shell.ui.value.refreshKey).toBe(1);
    });

    it('Esc 关闭、点击菜单外关闭、方向键在菜单项间移动高亮', async () => {
      mount();
      await act(async () => openMenu(0));
      const menu = screen.getByTestId('admin-tab-menu');
      const key = (name: string) => act(async () => void fireEvent.keyDown(menu, { key: name }));
      const highlighted = () => menu.querySelector('[data-slot=menu-item][data-highlighted]');
      await key('ArrowDown');
      const first = highlighted();
      expect(first).not.toBeNull();
      await key('ArrowDown');
      expect(highlighted()).not.toBe(first);
      await key('ArrowUp');
      expect(highlighted()).toBe(first);
      await key('Escape');
      expect(screen.queryByTestId('admin-tab-menu')).toBeNull();
      await act(async () => openMenu(0));
      await act(async () => fireEvent.pointerDown(document.body));
      expect(screen.queryByTestId('admin-tab-menu')).toBeNull();
    });

    it('键盘：ContextMenu 键与 Shift+F10 打开菜单', () => {
      mount();
      fireEvent.keyDown(within(tabs()[0]).getByRole('link'), { key: 'ContextMenu' });
      expect(screen.getByTestId('admin-tab-menu')).toBeTruthy();
      fireEvent.keyDown(screen.getByTestId('admin-tab-menu'), { key: 'Escape' });
      fireEvent.keyDown(within(tabs()[0]).getByRole('link'), { key: 'F10', shiftKey: true });
      expect(screen.getByTestId('admin-tab-menu')).toBeTruthy();
    });
  });

  describe('排序', () => {
    it('Shift+方向键移动页签；偏好关闭拖拽后无效', () => {
      const { shell } = mount();
      open(shell, '/search');
      fireEvent.keyDown(within(tabs()[1]).getByRole('link'), { key: 'ArrowLeft', shiftKey: true });
      expect(titles()).toEqual(['搜索', '资产']);
      fireEvent.keyDown(within(tabs()[0]).getByRole('link'), { key: 'ArrowRight', shiftKey: true });
      expect(titles()).toEqual(['资产', '搜索']);
      act(() => shell.preferences.setPath('tabbar.draggable', false));
      fireEvent.keyDown(within(tabs()[1]).getByRole('link'), { key: 'ArrowLeft', shiftKey: true });
      expect(titles()).toEqual(['资产', '搜索']);
    });

    it('从链接拖起完整页签，预览落点并在放下时提交排序', () => {
      const { shell } = mount();
      open(shell, '/search', '/entities/assets/AssetCategory');
      const [assets, , category] = tabs();
      tabs().forEach((tab, index) => {
        vi.spyOn(tab, 'getBoundingClientRect').mockReturnValue(new DOMRect(index * 100, 10, 100, 32));
      });
      const dataTransfer = new DataTransfer();
      const dragImage = vi.spyOn(dataTransfer, 'setDragImage').mockImplementation(() => undefined);
      const drag = (target: HTMLElement, type: string, clientX: number) =>
        fireEvent(
          target,
          Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY: 22 }), {
            dataTransfer
          })
        );
      const link = within(category).getByRole('link');
      drag(link, 'dragstart', 220);
      expect(dragImage).toHaveBeenCalledWith(category, 20, 12);
      expect(category.hasAttribute('data-reorder-placeholder')).toBe(false);
      drag(assets, 'dragover', 20);
      expect(category.hasAttribute('data-reorder-placeholder')).toBe(true);
      expect(category.style.getPropertyValue('--admin-reorder-offset')).toBe('-200px');
      expect(assets.style.getPropertyValue('--admin-reorder-offset')).toBe('100px');
      expect(titles()).toEqual(['资产', '搜索', '资产分类']);
      drag(category, 'dragend', 20);
      expect(category.hasAttribute('data-reorder-placeholder')).toBe(false);
      expect(assets.style.getPropertyValue('--admin-reorder-offset')).toBe('');
      expect(titles()).toEqual(['资产', '搜索', '资产分类']);

      drag(link, 'dragstart', 220);
      drag(assets, 'dragover', 20);
      drag(assets, 'drop', 20);
      expect(titles()).toEqual(['资产分类', '资产', '搜索']);
      expect(category.hasAttribute('data-reorder-placeholder')).toBe(false);
      expect(assets.style.getPropertyValue('--admin-reorder-offset')).toBe('');
    });
  });

  it('滚轮横向滚动页签（偏好开启时）', () => {
    const scrollBy = vi.fn();
    const { shell } = mount();
    open(shell, '/search');
    const scroller = screen.getByTestId('admin-tabbar').querySelector('.admin-tabbar-scroll') as HTMLUListElement;
    scroller.scrollBy = scrollBy;
    fireEvent.wheel(scroller, { deltaY: 40 });
    expect(scrollBy).toHaveBeenCalledWith({ left: 40 });
    act(() => shell.preferences.setPath('tabbar.wheelable', false));
    fireEvent.wheel(scroller, { deltaY: 40 });
    expect(scrollBy).toHaveBeenCalledOnce();
  });

  it('访问历史菜单按最近访问排列，可跳转；关闭偏好后隐藏', async () => {
    const { shell, navigated } = mount();
    open(shell, '/search', '/entities/assets/Asset');
    const history = screen.getByTestId('admin-tab-history');
    expect(screen.getByTestId('admin-tabbar').lastElementChild).toBe(history);
    expect(screen.queryAllByRole('menuitem', { name: '资产' })).toHaveLength(0);
    await act(async () => void fireEvent.click(history));
    const items = screen.getAllByRole('menuitem');
    expect(items.map(item => item.textContent)).toEqual(['资产', '搜索']);
    expect(items.map(item => item.getAttribute('href'))).toEqual(['/entities/assets/Asset', '/search']);
    await act(async () => void fireEvent.click(items[1]));
    expect(navigated.at(-1)).toBe('/search');
    act(() => shell.preferences.setPath('tabbar.visitHistory', false));
    expect(screen.queryByTestId('admin-tab-history')).toBeNull();
  });

  it('页签图标取自菜单节点，可由偏好关闭', () => {
    const { shell } = mount(
      {},
      {
        menu: [{ id: 'a', label: '资产', route: '/entities/assets/Asset', icon: <i data-testid='menu-icon' /> }]
      }
    );
    expect(within(screen.getByTestId('admin-tabbar')).getByTestId('menu-icon')).toBeTruthy();
    act(() => shell.preferences.setPath('tabbar.showIcon', false));
    expect(within(screen.getByTestId('admin-tabbar')).queryByTestId('menu-icon')).toBeNull();
  });
});
