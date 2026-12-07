# BuildEditableColumnsOptions

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L34)

构建可编辑列的选项

## Properties

### actionsTitle? \{#actionstitle\}

```ts
actionsTitle?: string;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L40)

操作列标题（默认「操作」）

---

### createdAtTitle? \{#createdattitle\}

```ts
createdAtTitle?: string;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L46)

创建时间列标题（默认「创建时间」）

---

### deleteLabel? \{#deletelabel\}

```ts
deleteLabel?: string;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L42)

删除按钮文案（默认「删除」）

---

### grants? \{#grants\}

```ts
grants?: RxDBGrantSnapshot;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L57)

授权快照（`rxdb.grants.snapshot`，US-029）：规则形式的删除按行判定，见 [deriveRowCapabilities](/api/rxio-model/functions/deriveRowCapabilities.md)

#### Remarks

没传时规则形式的行一律不出删除。快照变了要重新构建列，操作列才会按新快照出图标。

---

### i18n? \{#i18n\}

```ts
i18n?: ModelI18n;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L36)

组件翻译与格式化运行时。

---

### readOnly? \{#readonly\}

```ts
readOnly?: boolean;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:50](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L50)

实体所在的实例是只读的（`rxdb.readOnly`）：所有列都不可编辑，操作列只剩查看

---

### relatedItemsProviderFactory? \{#relateditemsproviderfactory\}

```ts
relatedItemsProviderFactory?: RelatedItemsProviderFactory;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L38)

关联实体候选 provider 工厂（按外键字段与关联实体名返回 provider）

---

### updatedAtTitle? \{#updatedattitle\}

```ts
updatedAtTitle?: string;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L48)

更新时间列标题（默认「更新时间」）

---

### viewLabel? \{#viewlabel\}

```ts
viewLabel?: string;
```

Defined in: [rxio-model/src/entity-table/columns/build-editable-columns.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/build-editable-columns.ts#L44)

查看按钮文案（默认「查看」）
