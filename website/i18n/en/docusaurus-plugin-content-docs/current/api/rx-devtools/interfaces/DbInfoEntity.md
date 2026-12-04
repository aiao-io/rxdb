# DbInfoEntity

Defined in: [types.ts:204](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L204)

`DB_INFO` 中单个实体的摘要。

## Properties

### encryptedFields \{#encryptedfields\}

```ts
encryptedFields: string[];
```

Defined in: [types.ts:210](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L210)

该实体被 metadata 标记为加密的顶层字段名；查询结果里这些字段已被遮罩。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [types.ts:206](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L206)

实体名（不含 namespace）。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [types.ts:208](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L208)

实体所属 namespace；未声明时为 `'public'`。
