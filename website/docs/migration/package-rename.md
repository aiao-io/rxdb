# @aiao/rxdb → @aiao/rx 包改名迁移

改名首发为 `0.0.29`。升级时把 `@aiao/rxdb` 及下表列出的依赖改成新包名。

| 旧包名                                                           | 新包名                                                         |
| ---------------------------------------------------------------- | -------------------------------------------------------------- |
| `@aiao/rxdb`                                                     | `@aiao/rx`                                                     |
| `@aiao/rxdb-{angular,react,vue}`                                 | `@aiao/rx-{angular,react,vue}`                                 |
| `@aiao/rxdb-adapter-*`                                           | `@aiao/rx-adapter-*`                                           |
| `@aiao/rxdb-plugin-*`                                            | `@aiao/rx-plugin-*`                                            |
| `@aiao/rxdb-{model,admin,i18n}` 及其 `-angular/-react/-vue` 绑定 | `@aiao/rx-{model,admin,i18n}` 及其 `-angular/-react/-vue` 绑定 |
| `@aiao/rxdb-{client-generator,devtools,taro,test}`               | `@aiao/rx-{client-generator,devtools,taro,test}`               |

仓库内的私有项目也一并改了名，不发布到 npm：Admin 模板 `@aiao/rxdb-admin-template-*` 改为 `@aiao/rx-admin-template-*`，DevTools 扩展 `rxdb-devtools-extension` 改为 `rx-devtools-extension`，内部模块 `@modules/rxdb-devtools-panel` 改为 `@modules/rx-devtools-panel`。只有克隆仓库、在脚本或 CI 里引用旧项目名与旧目录的用户需要同步改名。`@aiao/rxdb-adapter-desktop` 用户按[桌面适配器拆分](/migration/desktop-split.md)选择 Electron 或 Tauri 包。

## 公开标识符改名

公开 API 的类名、函数名、类型名和导出名里的 `RxDB` 改为 `AiaoRx`（小驼峰写作 `aiaoRx`），实例属性 `rxdb` 改为 `rx`。签名与行为不变，只是名字不同。

| 旧                                                                    | 新                                                                 |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `RxDB`、`RxDBOptions`、`RxDBError`、`RxDBBranch`                      | `AiaoRx`、`AiaoRxOptions`、`AiaoRxError`、`AiaoRxBranch`           |
| `provideRxDB`、`injectRxDB`、`useRxDB`、`RxDBProvider`                | `provideAiaoRx`、`injectAiaoRx`、`useAiaoRx`、`AiaoRxProvider`     |
| `IRxDBAdapter`、`RxDBAdapterPGlite`、`RxDBAdapterSqliteBase`          | `IAiaoRxAdapter`、`AiaoRxAdapterPGlite`、`AiaoRxAdapterSqliteBase` |
| `rxDBPluginHistory`、`rxDBPluginSync`                                 | `aiaoRxPluginHistory`、`aiaoRxPluginSync`                          |
| `handle_rxdb_change`（`@aiao/rx-adapter-sqlite-core` 的导出）         | `handle_rx_change`                                                 |
| 适配器与选项上的实例属性 `rxdb`，例如 `adapter.rxdb`                  | `rx`，例如 `adapter.rx`                                            |
| Angular 选择器 `rxdb-entity-detail`、`[rxdbChangeDetector]`           | `rx-entity-detail`、`[rxChangeDetector]`                           |
| `*rxdbAdminPage`、`[rxdbAdminRemount]`、`[rxdbTreeItem]` 等指令选择器 | `*rxAdminPage`、`[rxAdminRemount]`、`[rxTreeItem]`                 |

对自己的源码做一次区分大小写的替换即可：`RxDB`→`AiaoRx`、`rxDB`→`aiaoRx`，再把指向实例的变量与属性 `rxdb` 改成 `rx`。

## 迁移步骤

1. 按表更新 `package.json`。改名的包使用同一发布批次的版本。
2. 更新源码的 `import`、配置中的包路径和包的子路径引用，并按上一节改公开标识符与 Angular 选择器。
3. 重新安装依赖，运行类型检查和测试。不要对数据库文件、系统表、备份 manifest 或跨进程命令做裸字符串替换；这些值按[落盘与跨进程标识符迁移](/migration/persisted-identifiers.md)执行双读、原子迁移或冻结。
4. 升级前备份数据库并更新所有共享同一数据库的客户端。`0.0.29` 的改名发布同时承接系统 schema 迁移，旧客户端在升级后的库上必须得到明确的版本错误，不能创建第二套空系统表。
