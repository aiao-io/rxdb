# ModelInfo

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L6)

模型信息接口

## Properties

### displayName \{#displayname\}

```ts
displayName: string;
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L10)

实体显示名称

---

### entityClass \{#entityclass\}

```ts
entityClass: new (...args) => unknown;
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L12)

实体类构造函数

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| ...`args` | `never`[] |

#### Returns

`unknown`

---

### metadata \{#metadata\}

```ts
metadata: EntityMetadata;
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L14)

RxDB 实体元数据

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L8)

实体名称
