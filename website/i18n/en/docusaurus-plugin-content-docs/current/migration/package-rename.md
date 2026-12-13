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

## Upgrade steps

1. Update `package.json` using the table above. Use versions of the renamed packages from the same release.
2. Update imports, configuration paths, and package subpaths. Continue using public identifiers such as `RxDB`, `RxDBBranch`, and `rxDBPluginSync`.
3. Reinstall dependencies, then run type checks and tests. Keep your existing database paths, the `rxdb_change` and `rxdb_migration` system tables, and the `rxdb.config.*` configuration keys.
4. Back up the database and upgrade every client that shares it. This release upgrades the system schema from 7 to 9. Older clients cannot open the upgraded database.
