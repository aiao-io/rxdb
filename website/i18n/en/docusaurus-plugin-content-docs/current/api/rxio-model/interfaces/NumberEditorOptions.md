# NumberEditorOptions

Defined in: [rxio-model/src/entity-table/editors/number-editor.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/number-editor.ts#L7)

数字编辑器的可选行为配置

## Properties

### bigint? \{#bigint\}

```ts
bigint?: boolean;
```

Defined in: [rxio-model/src/entity-table/editors/number-editor.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/number-editor.ts#L9)

true 为 64 位大整数模式（值类型 bigint）

---

### max? \{#max\}

```ts
max?: number;
```

Defined in: [rxio-model/src/entity-table/editors/number-editor.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/number-editor.ts#L13)

最大值（含）

---

### min? \{#min\}

```ts
min?: number;
```

Defined in: [rxio-model/src/entity-table/editors/number-editor.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/number-editor.ts#L11)

最小值（含）

---

### step? \{#step\}

```ts
step?: number;
```

Defined in: [rxio-model/src/entity-table/editors/number-editor.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/number-editor.ts#L15)

取值步长（相对 min 对齐，容差 1e-8）
