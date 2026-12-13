# registerEditor()

```ts
function registerEditor(name, editor): void;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-factory.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-factory.ts#L58)

注册自定义编辑器

业务层调用此函数注册领域相关编辑器（如属性类型选择器）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `name`    | `string`  | 编辑器名称  |
| `editor`  | `unknown` | 编辑器实例  |

## Returns

`void`
