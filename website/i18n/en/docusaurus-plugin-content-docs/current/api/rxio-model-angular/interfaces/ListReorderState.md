# ListReorderState

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L15)

判定列表能否拖拽排序时用到的列表状态

## Properties

### fixedQuery \{#fixedquery\}

```ts
readonly fixedQuery: ListFixedQuery | undefined;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L25)

外部传入的固定查询

---

### fullyLoaded \{#fullyloaded\}

```ts
readonly fullyLoaded: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L27)

排序域已全部加载：没有下一页且不在加载中

---

### hasDrafts \{#hasdrafts\}

```ts
readonly hasDrafts: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L31)

存在未落库的草稿行

---

### hasPendingEdits \{#haspendingedits\}

```ts
readonly hasPendingEdits: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L33)

存在未完成的单元格编辑写入

---

### hasReadonlyRows \{#hasreadonlyrows\}

```ts
readonly hasReadonlyRows: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L29)

存在只读行（无编辑权限）

---

### hasUserFilter \{#hasuserfilter\}

```ts
readonly hasUserFilter: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L21)

用户在筛选框里加了条件

---

### metadata \{#metadata\}

```ts
readonly metadata:
  | ManualOrderListMetadata
  | undefined;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L17)

当前实体元数据；未注册实体为 `undefined`

---

### reorderPending \{#reorderpending\}

```ts
readonly reorderPending: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L35)

上一次拖拽的重排还没落定

---

### selectMode \{#selectmode\}

```ts
readonly selectMode: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L23)

列表处于关联选择模式

---

### sortOrder \{#sortorder\}

```ts
readonly sortOrder: "desc" | "normal" | "asc";
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L19)

列头排序状态；只有 `normal`（未按列排序）时显示的才是手动顺序
