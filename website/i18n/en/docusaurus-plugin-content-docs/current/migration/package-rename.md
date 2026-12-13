# Renaming @aiao/rxdb packages to @aiao/rx

Version `0.0.29` is the first release under the new names. Update the dependencies listed below when upgrading.

| Old package                                                | New package                                              |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| `@aiao/rxdb`                                               | `@aiao/rx`                                               |
| `@aiao/rxdb-{angular,react,vue}`                           | `@aiao/rx-{angular,react,vue}`                           |
| `@aiao/rxdb-adapter-*`                                     | `@aiao/rx-adapter-*`                                     |
| `@aiao/rxdb-plugin-*`                                      | `@aiao/rx-plugin-*`                                      |
| `@aiao/rxdb-{model,admin,i18n}` and `-angular/-react/-vue` | `@aiao/rx-{model,admin,i18n}` and `-angular/-react/-vue` |
| `@aiao/rxdb-{client-generator,devtools,taro,test}`         | `@aiao/rx-{client-generator,devtools,taro,test}`         |

The private projects in this repository were renamed too and are not published to npm: the Admin templates `@aiao/rxdb-admin-template-*` became `@aiao/rx-admin-template-*`, the DevTools extension `rxdb-devtools-extension` became `rx-devtools-extension`, and the internal module `@modules/rxdb-devtools-panel` became `@modules/rx-devtools-panel`. Only scripts or CI that reference the old project names or directories need the same rename after you clone the repository. If you use `@aiao/rxdb-adapter-desktop`, follow the [desktop adapter split](/migration/desktop-split.md) to choose the Electron or Tauri package.

## Public identifier renames

In the names of public classes, functions, types and exports, `RxDB` becomes `AiaoRx` (`aiaoRx` in lower camel case), and the instance property `rxdb` becomes `rx`. Signatures and behavior are unchanged; only the names differ.

| Old                                                                          | New                                                                |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `RxDB`, `RxDBOptions`, `RxDBError`, `RxDBBranch`                             | `AiaoRx`, `AiaoRxOptions`, `AiaoRxError`, `AiaoRxBranch`           |
| `provideRxDB`, `injectRxDB`, `useRxDB`, `RxDBProvider`                       | `provideAiaoRx`, `injectAiaoRx`, `useAiaoRx`, `AiaoRxProvider`     |
| `IRxDBAdapter`, `RxDBAdapterPGlite`, `RxDBAdapterSqliteBase`                 | `IAiaoRxAdapter`, `AiaoRxAdapterPGlite`, `AiaoRxAdapterSqliteBase` |
| `rxDBPluginHistory`, `rxDBPluginSync`                                        | `aiaoRxPluginHistory`, `aiaoRxPluginSync`                          |
| `handle_rxdb_change` (exported by `@aiao/rx-adapter-sqlite-core`)            | `handle_rx_change`                                                 |
| The instance property `rxdb` on adapters and options, e.g. `adapter.rxdb`    | `rx`, e.g. `adapter.rx`                                            |
| Angular selectors `rxdb-entity-detail`, `[rxdbChangeDetector]`               | `rx-entity-detail`, `[rxChangeDetector]`                           |
| Directive selectors `*rxdbAdminPage`, `[rxdbAdminRemount]`, `[rxdbTreeItem]` | `*rxAdminPage`, `[rxAdminRemount]`, `[rxTreeItem]`                 |

A case-sensitive replace over your own sources is enough: `RxDB`→`AiaoRx`, `rxDB`→`aiaoRx`, then rename variables and properties that hold the instance from `rxdb` to `rx`.

## Upgrade steps

1. Update `package.json` using the table above. Use versions of the renamed packages from the same release.
2. Update imports, configuration paths, and package subpaths, then rename the public identifiers and Angular selectors as listed in the previous section.
3. Reinstall dependencies, then run type checks and tests. Do not apply a raw string replacement to database files, system tables, backup manifests, or cross-process commands; follow the [persisted identifier migration](/migration/persisted-identifiers.md) for compatibility reads, atomic migrations, and frozen values.
4. Back up the database and upgrade every client that shares it. The `0.0.29` rename release also carries the system-schema migration. Older clients must receive an explicit version error instead of creating a second empty system-table set.
