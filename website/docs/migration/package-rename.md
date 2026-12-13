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

## 迁移步骤

1. 按表更新 `package.json`。改名的包使用同一发布批次的版本。
2. 更新源码的 `import`、配置中的包路径和包的子路径引用。继续用 `RxDB`、`RxDBBranch`、`rxDBPluginSync` 等公开标识符。
3. 重新安装依赖，运行类型检查和测试。数据库路径、系统表 `rxdb_change`、`rxdb_migration` 和配置键 `rxdb.config.*` 沿用原值。
4. 升级前备份数据库并更新所有共享同一数据库的客户端。这次发布把系统 schema 从 7 升到 9，旧客户端无法打开升级后的数据库。
