# pgliteServerExtensionRequirementsOf()

```ts
function pgliteServerExtensionRequirementsOf(entities): PGliteServerExtensionRequirements;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L38)

一组实体要求适配器装载的 PGlite 服务端扩展（见 `pglite-server-extensions.ts`）：
有实体声明了区间排他（`exclusions`）即要 `btree_gist`。

## Parameters

| Parameter  | Type                                                            | Description                              |
| ---------- | --------------------------------------------------------------- | ---------------------------------------- |
| `entities` | readonly [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] | 参与建库的实体（`rxdb.config.entities`） |

## Returns

[`PGliteServerExtensionRequirements`](/api/rxio-adapter-pglite/interfaces/PGliteServerExtensionRequirements.md)

## Remarks

浏览器 / Node 下适配器据此自动装载；桌面端（Electron）的 PGlite 由宿主在主进程创建，
宿主用同一个判定决定要不要在 `createRuntime` 里装 `@electric-sql/pglite/contrib/btree_gist`。
