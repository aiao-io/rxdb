# ListViewSettingsController

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view-settings.ts#L14)

三框架共用的列表配置弹层定位、指针拖拽与键盘重排。

## Constructors

### Constructor

```ts
new ListViewSettingsController(root, options): ListViewSettingsController;
```

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view-settings.ts#L20)

#### Parameters

| Parameter | Type                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------ |
| `root`    | `HTMLElement`                                                                                          |
| `options` | [`ListViewSettingsControllerOptions`](/api/rxio-model/interfaces/ListViewSettingsControllerOptions.md) |

#### Returns

`ListViewSettingsController`

## Methods

### dispose() \{#dispose\}

```ts
dispose(): void;
```

Defined in: [rxio-model/src/entity-list/list-view-settings.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view-settings.ts#L44)

释放弹层与拖拽监听，取消尚未提交的拖拽。

#### Returns

`void`
