# ListViewState

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/list-view.d.ts#L7)

实体列表的字段配置、查询排序与单字段分组。

## Properties

### fieldOrder \{#fieldorder\}

```ts
fieldOrder: string[];
```

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/list-view.d.ts#L9)

用户指定的字段顺序，其余字段按模型声明顺序追加。

---

### groupBy \{#groupby\}

```ts
groupBy: string | null;
```

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/list-view.d.ts#L15)

分组字段，空值表示平铺展示。

---

### hiddenFields \{#hiddenfields\}

```ts
hiddenFields: string[];
```

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/list-view.d.ts#L11)

隐藏的数据字段，操作列与选择列始终保留。

---

### sorts \{#sorts\}

```ts
sorts: (OrderBy < string) > [];
```

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/list-view.d.ts#L13)

按优先级排列的查询排序规则。
