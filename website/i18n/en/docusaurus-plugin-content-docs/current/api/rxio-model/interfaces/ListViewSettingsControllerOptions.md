# ListViewSettingsControllerOptions

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/list-view-settings.ts#L6)

列表配置交互控制器使用的字段顺序与重排回调。

## Properties

### fields \{#fields\}

```ts
fields: () => readonly string[];
```

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/list-view-settings.ts#L8)

当前字段序列，顺序与面板中的字段行一致。

#### Returns

readonly `string`[]

---

### onReorder \{#onreorder\}

```ts
onReorder: (fields) => void;
```

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/list-view-settings.ts#L10)

提交字段的新顺序。

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `fields`  | `string`[] |

#### Returns

`void`
