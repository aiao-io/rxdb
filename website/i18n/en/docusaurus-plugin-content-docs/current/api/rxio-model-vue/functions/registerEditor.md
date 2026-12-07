# registerEditor()

```ts
function registerEditor(name, editor): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-factory.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-factory.d.ts#L15)

注册自定义编辑器

业务层调用此函数注册领域相关编辑器（如属性类型选择器）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `name`    | `string`  | 编辑器名称  |
| `editor`  | `unknown` | 编辑器实例  |

## Returns

`void`
