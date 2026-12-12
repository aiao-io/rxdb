# BomSqlDialect

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:10](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L10)

占位符与表引用的方言差异。

## Methods

### encode() \{#encode\}

```ts
encode(value): unknown;
```

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:16](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L16)

绑定值编码：SQLite 不支持 Date 绑定，转 ISO 文本；PGlite 原样。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

#### Returns

`unknown`

---

### placeholder() \{#placeholder\}

```ts
placeholder(index): string;
```

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:12](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L12)

第 n 个（0 起）参数的占位符文本。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `index`   | `number` |

#### Returns

`string`

---

### table() \{#table\}

```ts
table(table): string;
```

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:14](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L14)

表引用（BOM 实体共享 `bom` 命名空间）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `table`   | `string` |

#### Returns

`string`
