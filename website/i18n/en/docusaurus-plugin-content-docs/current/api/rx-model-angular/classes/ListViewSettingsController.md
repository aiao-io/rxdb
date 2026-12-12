# ListViewSettingsController

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:9

三框架共用的列表配置弹层定位、指针拖拽与键盘重排。

## Constructors

### Constructor

```ts
new ListViewSettingsController(root, options): ListViewSettingsController;
```

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:11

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

Defined in: packages/rx-model/dist/entity-list/list-view-settings.d.ts:13

释放弹层与拖拽监听，取消尚未提交的拖拽。

#### Returns

`void`
