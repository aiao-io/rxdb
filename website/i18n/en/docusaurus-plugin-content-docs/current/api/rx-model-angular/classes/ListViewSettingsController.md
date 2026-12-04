# ListViewSettingsController

Defined in: [rx-model/dist/entity-list/list-view-settings.d.ts:9](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/list-view-settings.d.ts#L9)

三框架共用的列表配置弹层定位、指针拖拽与键盘重排。

## Constructors

### Constructor

```ts
new ListViewSettingsController(root, options): ListViewSettingsController;
```

Defined in: [rx-model/dist/entity-list/list-view-settings.d.ts:11](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/list-view-settings.d.ts#L11)

#### Parameters

| Parameter | Type                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| `root`    | `HTMLElement`                                                                                                |
| `options` | [`ListViewSettingsControllerOptions`](/api/rx-model-angular/interfaces/ListViewSettingsControllerOptions.md) |

#### Returns

`ListViewSettingsController`

## Methods

### dispose() \{#dispose\}

```ts
dispose(): void;
```

Defined in: [rx-model/dist/entity-list/list-view-settings.d.ts:13](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/list-view-settings.d.ts#L13)

释放弹层与拖拽监听，取消尚未提交的拖拽。

#### Returns

`void`
