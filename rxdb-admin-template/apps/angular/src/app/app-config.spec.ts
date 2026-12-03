import { Entity, EntityBase, PropertyType, RelationKind, RxDB } from '@aiao/rxdb';
import { createBootstrapScript, createMemoryStorage } from '@aiao/rxdb-admin';
import { validateSpaceAccess, validateWorkbenchDeclarations } from '@rxdb-admin-template/collaboration/auth';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { createServer } from 'vite';
import { describe, expect, it, vi } from 'vitest';
import { appHtmlPlugin } from '../../app-html-plugin';
import { appConfig, type AppConfig } from './app-config';
import { ENTITIES, SPACE_ACCESS, WORKBENCH_ACCESS_TARGETS } from './entities/workbench-entities';
import { createWorkbenchDatabase } from './rxdb/setup_rxdb';
import { createWorkbenchShell } from './shell/workbench-shell';

const customConfig: AppConfig = {
  title: '设备 <管理> & "运维"',
  description: '独立应用的 "说明" & <配置>',
  brandTitle: '设备管理',
  dbName: 'equipment-admin',
  storagePrefix: 'equipment.admin',
  visibleNamespaces: ['equipment']
};

describe('应用配置接线', () => {
  it('创建数据库时使用应用配置，默认实例仍沿用已有数据名称', async () => {
    const webdriver = vi.spyOn(window.navigator, 'webdriver', 'get').mockReturnValue(false);
    const defaults = createWorkbenchDatabase(appConfig);
    const custom = createWorkbenchDatabase(customConfig);
    try {
      expect(defaults.config.dbName).toContain('admin-workbench');
      expect(custom.config.dbName).toContain(customConfig.dbName);
      expect(custom.config.dbName).not.toBe(defaults.config.dbName);
    } finally {
      await Promise.all([defaults.destroy(), custom.destroy()]);
      webdriver.mockRestore();
    }
  });

  it('品牌与偏好存储使用应用配置，同源应用互不覆盖', () => {
    const local = createMemoryStorage();
    const storage = { local, session: createMemoryStorage() };
    const defaults = createWorkbenchShell(appConfig, { storage, host: {} });
    const custom = createWorkbenchShell(customConfig, { storage, host: {} });
    expect(custom.brandTitle).toBe('设备管理');
    custom.theme.set('dark');
    expect(defaults.preferences.value.theme.name).toBe('system');
    custom.destroy();
    defaults.destroy();
    expect(local.getItem('equipment.admin.preferences')).toContain('"dark"');
    expect(local.getItem('aiao.workbench.angular.preferences')).toBeNull();
  });

  it('Vite 转换真实 HTML：标题、说明与首屏偏好键来自同一配置且正确转义', async () => {
    const server = await createServer({
      configFile: false,
      root: resolve(import.meta.dirname, '../..'),
      plugins: [appHtmlPlugin(createBootstrapScript, customConfig)],
      server: { middlewareMode: true, hmr: false, ws: false },
      optimizeDeps: { noDiscovery: true, include: [] }
    });
    try {
      const template = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
      const html = await server.transformIndexHtml('/index.html', template);
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      expect(parsed.title).toBe(customConfig.title);
      expect(parsed.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(customConfig.description);
      expect(html).not.toContain('%APP_');
      const bootstrap = parsed.querySelector('script[data-app-bootstrap]')?.textContent;
      expect(bootstrap).toContain('equipment.admin.preferences');
      expect(bootstrap).not.toContain('aiao.workbench.angular.preferences');
      const root = document.implementation.createHTMLDocument().documentElement;
      const local = createMemoryStorage({
        'equipment.admin.preferences': JSON.stringify({ version: 1, values: { theme: { name: 'dark' } } }),
        'aiao.workbench.angular.preferences': JSON.stringify({ version: 1, values: { theme: { name: 'light' } } })
      });
      runInNewContext(bootstrap ?? '', {
        document: { documentElement: root },
        localStorage: local,
        matchMedia: () => ({ matches: false })
      });
      expect(root.getAttribute('data-theme')).toBe('dark');
    } finally {
      await server.close();
    }
  });
});

describe('所需权限的声明（ADMIN-US-242 AC#6，三端同一组正负例）', () => {
  it('默认模板不声明任何项；合法的声明（工作台实体或登记的页面、六项之内的权限）原样通过', () => {
    expect(appConfig.spaceAccess).toBeUndefined();
    expect(SPACE_ACCESS).toEqual({});
    expect(validateSpaceAccess({ 'assets/AssetCategory': { requires: ['merge'] } }, WORKBENCH_ACCESS_TARGETS)).toEqual({
      'assets/AssetCategory': { requires: ['merge'] }
    });
  });

  it('指向不存在的实体、权限名不在六项之内、形状不对时启动即报错并指出是哪一项', () => {
    // planning 夹具注册即进工作台（ADMIN-US-246），可以声明；指向注册清单之外的实体照旧报错
    expect(validateSpaceAccess({ 'planning/Project': { requires: ['merge'] } }, WORKBENCH_ACCESS_TARGETS)).toEqual({
      'planning/Project': { requires: ['merge'] }
    });
    expect(() => validateSpaceAccess({ 'planning/Nope': { requires: ['merge'] } }, WORKBENCH_ACCESS_TARGETS)).toThrow(
      'spaceAccess["planning/Nope"]: no workbench entity or registered page with this key'
    );
    expect(() =>
      validateSpaceAccess({ 'assets/AssetCategory': { requires: ['publish'] } }, WORKBENCH_ACCESS_TARGETS)
    ).toThrow('spaceAccess["assets/AssetCategory"].requires: "publish" is not a permission');
    expect(() => validateSpaceAccess({ 'assets/AssetCategory': ['merge'] }, WORKBENCH_ACCESS_TARGETS)).toThrow(
      'spaceAccess["assets/AssetCategory"]: must be an object'
    );
  });
});

/** 启动期校验的夹具实体（命名空间 `fixture`）：AC#2 的前三种错误配置各一个。 */
@Entity({
  name: 'FixtureSettings',
  namespace: 'fixture',
  tableName: 'fixture_settings',
  properties: [
    { name: 'name', type: PropertyType.string, required: true },
    { name: 'payload', type: PropertyType.json, nullable: true }
  ]
})
class FixtureSettings extends EntityBase {}

@Entity({
  name: 'FixtureVault',
  namespace: 'fixture',
  tableName: 'fixture_vault',
  properties: [
    { name: 'name', type: PropertyType.string, required: true },
    { name: 'secret', type: PropertyType.string, encrypted: true, nullable: true }
  ]
})
class FixtureVault extends EntityBase {}

@Entity({
  name: 'FixtureTask',
  namespace: 'fixture',
  tableName: 'fixture_task',
  properties: [{ name: 'name', type: PropertyType.string, required: true }],
  relations: [{ name: 'owner', kind: RelationKind.MANY_TO_ONE, mappedEntity: 'FixtureOwner', mappedProperty: 'tasks' }]
})
class FixtureTask extends EntityBase {}

describe('注册实体进工作台的启动期校验（ADMIN-US-246 AC#2，三端同名用例）', () => {
  it('默认的注册清单（资产与 planning）都能进工作台：校验通过，工作台的实体清单就是注册清单', () => {
    expect(validateWorkbenchDeclarations(ENTITIES, undefined, WORKBENCH_ACCESS_TARGETS)).toEqual({});
    expect(WORKBENCH_ACCESS_TARGETS.entities).toEqual(
      expect.arrayContaining(['assets/AssetCategory', 'assets/Asset', 'assets/AssetEvent', 'planning/Project'])
    );
    expect(WORKBENCH_ACCESS_TARGETS.entities).toHaveLength(ENTITIES.length);
  });

  it('注册的实体含 JSON 字段：报配置错误，写明实体、字段，以及含这类字段的实体本轮不能进工作台', () => {
    expect(() =>
      validateWorkbenchDeclarations([...ENTITIES, FixtureSettings], undefined, WORKBENCH_ACCESS_TARGETS)
    ).toThrow(
      'workbench entity "fixture/FixtureSettings" field "payload": value type "json" cannot travel the commit channel; ' +
        'entities with JSON, array, key-value, bigint or binary fields cannot join the workbench in this release ' +
        '(there is no local-only fallback)'
    );
  });

  it('注册的实体含加密字段：报配置错误，写明实体与字段', () => {
    expect(() =>
      validateWorkbenchDeclarations([...ENTITIES, FixtureVault], undefined, WORKBENCH_ACCESS_TARGETS)
    ).toThrow(
      'workbench entity "fixture/FixtureVault" field "secret": encrypted fields cannot travel the commit channel'
    );
  });

  it('单值关联指向不在注册清单里的实体：报配置错误，写明实体、关联与指向的实体', () => {
    expect(() =>
      validateWorkbenchDeclarations([...ENTITIES, FixtureTask], undefined, WORKBENCH_ACCESS_TARGETS)
    ).toThrow(
      'workbench entity "fixture/FixtureTask" relation "owner": points to "fixture/FixtureOwner", ' +
        'which is not in the registration list'
    );
  });

  it('注册清单有误时本机库与工作台副本的模块一导入就失败：错误在创建任何数据库实例之前抛出，应用不带着错误配置运行', async () => {
    const init = vi.spyOn(RxDB.prototype, 'init');
    const connect = vi.spyOn(RxDB.prototype, 'connect');
    vi.resetModules();
    vi.doMock('./entities/planning-entities', () => ({ PLANNING_ENTITIES: [FixtureSettings] }));
    try {
      const expected = { name: 'WorkbenchEntityError', message: expect.stringContaining('"fixture/FixtureSettings"') };
      await expect(import('./rxdb/team-database')).rejects.toMatchObject(expected);
      await expect(import('./rxdb/setup_rxdb')).rejects.toMatchObject(expected);
      await expect(import('./entities/workbench-entities')).rejects.toMatchObject(expected);
      expect(init).not.toHaveBeenCalled();
      expect(connect).not.toHaveBeenCalled();
    } finally {
      vi.doUnmock('./entities/planning-entities');
      vi.resetModules();
      init.mockRestore();
      connect.mockRestore();
    }
  });
});
