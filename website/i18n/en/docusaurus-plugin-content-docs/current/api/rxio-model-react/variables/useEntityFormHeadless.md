# useEntityFormHeadless

```ts
const useEntityFormHeadless: (options) => UseEntityFormResult = useEntityForm;
```

Defined in: [rxio-model-react/src/entity-form/headless.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-form/headless.ts#L60)

便于组合式 API 使用的命名别名。

将共享表单状态绑定到 React 生命周期。

## Parameters

| Parameter | Type                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ |
| `options` | [`EntityFormControllerOptions`](/api/rxio-model-react/interfaces/EntityFormControllerOptions.md) |

## Returns

[`UseEntityFormResult`](/api/rxio-model-react/interfaces/UseEntityFormResult.md)

## Remarks

字段和模式变化保留草稿；宿主数据语义变化才重置。控制器随组件 state 保留，
StrictMode 回放与 `<Activity>` 隐藏后重显都沿用同一实例。
