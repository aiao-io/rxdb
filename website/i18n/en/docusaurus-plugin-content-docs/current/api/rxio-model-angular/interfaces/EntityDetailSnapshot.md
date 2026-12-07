# EntityDetailSnapshot

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:4](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L4)

详情页模式、Tab、表单草稿和保存生命周期快照。

## Properties

### activeTab \{#activetab\}

```ts
readonly activeTab: string;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L6)

---

### error \{#error\}

```ts
readonly error: unknown;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L11)

---

### form \{#form\}

```ts
readonly form: EntityFormSnapshot;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L9)

同一详情草稿的表单快照。

---

### mode \{#mode\}

```ts
readonly mode: "view" | "edit" | "create";
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L5)

---

### open \{#open\}

```ts
readonly open: boolean;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L12)

---

### saving \{#saving\}

```ts
readonly saving: boolean;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L10)

---

### tabs \{#tabs\}

```ts
readonly tabs: readonly DetailTab[];
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/headless.d.ts#L7)
