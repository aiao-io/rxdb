# @aiao/rxdb-* → @aiao/rxio-* 包改名迁移

1.0 发布起，`@aiao` 作用域下所有 `rxdb` 前缀的包统一改名为 `rxio` 前缀：

| 旧包名                                              | 新包名                                              |
| --------------------------------------------------- | --------------------------------------------------- |
| `@aiao/rxdb`                                        | `@aiao/rxio`                                        |
| `@aiao/rxdb-angular` / `-react` / `-vue`            | `@aiao/rxio-angular` / `-react` / `-vue`            |
| `@aiao/rxdb-adapter-*`                              | `@aiao/rxio-adapter-*`                              |
| `@aiao/rxdb-plugin-*`                               | `@aiao/rxio-plugin-*`                               |
| `@aiao/rxdb-model` / `-angular` / `-react` / `-vue` | `@aiao/rxio-model` / `-angular` / `-react` / `-vue` |
| `@aiao/rxdb-admin` / `-angular` / `-react` / `-vue` | `@aiao/rxio-admin` / `-angular` / `-react` / `-vue` |
| `@aiao/rxdb-client-generator`                       | `@aiao/rxio-client-generator`                       |
| `@aiao/rxdb-test`                                   | `@aiao/rxio-test`                                   |

旧包名不再发布新版本；`rxdb-devtools-panel`、`rxdb-devtools-extension`、`rxdb-admin-template-*` 保持原名。

## 哪些不变

- **公开 API 名**：`RxDB`、`RxDBBranch`、`rxDBPluginSync` 等类、函数与类型名不变，只改 `import` 的包路径。
- **持久化格式**：数据库文件名、系统表（`rxdb_change`、`rxdb_migration` 等）、Web Lock 名（`rxdb-sqlite-storage:<key>`）、临时文件后缀（`.rxdb-tmp`）、桌面数据目录（`rxdb-data/`、`rxdb-files/`）都不变，升级包名不会丢失数据。
- **运行时键**：`rxdb.config.*` 配置键、`rxdb:US-*` 能力编号、`rxdb_demo-*` 应用 ID 等保持不变。

## 迁移步骤

1. 把 `package.json` 里的依赖从旧包名改成新包名（对照上表）。
2. 把源码里 `from '@aiao/rxdb...'` 的 import 改成 `'@aiao/rxio...'`。一次性替换可用：

   ```bash
   grep -rl "@aiao/rxdb" src | xargs sed -i '' 's/@aiao\/rxdb/@aiao\/rxio/g'
   ```

   注意保留 `@aiao/rxdb-devtools-panel`、`@aiao/rxdb-devtools-extension` 与 `@aiao/rxdb-admin-template-*`（这三个包未改名）。

3. 重新安装依赖并跑一次类型检查；API 名未变，业务代码无需其他改动。
