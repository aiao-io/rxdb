# ListViewSettingsController

Defined in: [rxio-model/dist/entity-list/list-view-settings.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/list-view-settings.d.ts#L9)

三框架共用的列表配置弹层定位、指针拖拽与键盘重排。

## Constructors

### Constructor

```ts
new ListViewSettingsController(root, options): ListViewSettingsController;
```

Defined in: [rxio-model/dist/entity-list/list-view-settings.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/list-view-settings.d.ts#L11)

#### Parameters

| Parameter | Type                                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| `root`    | `HTMLElement`                                                                                                  |
| `options` | [`ListViewSettingsControllerOptions`](/api/rxio-model-angular/interfaces/ListViewSettingsControllerOptions.md) |

#### Returns

`ListViewSettingsController`

## Methods

### dispose() \{#dispose\}

```ts
dispose(): void;
```

Defined in: [rxio-model/dist/entity-list/list-view-settings.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/list-view-settings.d.ts#L13)

释放弹层与拖拽监听，取消尚未提交的拖拽。

#### Returns

`void`
