# ListViewSettingsControllerOptions

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:2

列表配置交互控制器使用的字段顺序与重排回调。

## Properties

### fields \{#fields\}

```ts
fields: () => readonly string[];
```

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:4

当前字段序列，顺序与面板中的字段行一致。

#### Returns

readonly `string`[]

---

### onReorder \{#onreorder\}

```ts
onReorder: (fields) => void;
```

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:6

提交字段的新顺序。

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `fields`  | `string`[] |

#### Returns

`void`
