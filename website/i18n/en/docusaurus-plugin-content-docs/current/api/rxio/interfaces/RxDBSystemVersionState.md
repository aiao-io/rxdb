# RxDBSystemVersionState

Defined in: [rxio/src/system/migration.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L117)

从迁移记录里读出来的两个版本号

## Remarks

全新库读到的是 `{ schemaVersion: 0, codecVersion: 0 }`——**0 表示「没有水位行」而不是「版本 0」**，
因为水位号从 1 起编（[getRxDBSystemVersionState](/api/rxio/functions/getRxDBSystemVersionState.md) 拒绝 `0` 前缀的编码）。于是
「未初始化」和「落后」在下游是同一条路径：都不满足 [isCurrentRxDBSystemVersion](/api/rxio/functions/isCurrentRxDBSystemVersion.md)，
都走那一整块幂等的 `migrateSystemSchema()`。

## Properties

### codecVersion \{#codecversion\}

```ts
codecVersion: number;
```

Defined in: [rxio/src/system/migration.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L122)

变更编解码版本，`0` 表示库里还没有水位行

---

### schemaVersion \{#schemaversion\}

```ts
schemaVersion: number;
```

Defined in: [rxio/src/system/migration.ts:119](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/migration.ts#L119)

系统表结构版本，`0` 表示库里还没有水位行
