# SqliteBlankDatabase

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.types.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.types.ts#L86)

[SqliteClientLike.describeBlankDatabase](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md#describeblankdatabase) 的结果。

## Properties

### description \{#description\}

```ts
readonly description: string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.types.ts:92](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.types.ts#L92)

全部行的描述；没有对象时为空串。结构与行的描述都相同即内容相同。

---

### objects \{#objects\}

```ts
readonly objects: readonly string[];
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.types.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.types.ts#L88)

用户对象的 `type:name`（不含 `sqlite_` 开头的内部对象），按字典序。

---

### shape \{#shape\}

```ts
readonly shape: string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.types.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.types.ts#L90)

结构与每张表行数的描述；没有对象时为空串。恢复先比它，相同才去读目标的行。
