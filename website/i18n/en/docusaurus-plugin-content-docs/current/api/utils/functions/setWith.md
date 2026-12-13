# setWith()

```ts
function setWith<T>(object, path, value, customFun): T;
```

Defined in: [packages/utils/src/object/setWith.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/object/setWith.ts#L14)

使用自定义容器工厂设置嵌套路径。

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` |

## Parameters

| Parameter   | Type                                           | Description                    |
| ----------- | ---------------------------------------------- | ------------------------------ |
| `object`    | `T`                                            | 要修改的对象                   |
| `path`      | `string`                                       | 点号或方括号路径               |
| `value`     | `unknown`                                      | 要设置的值                     |
| `customFun` | (`currentValue`, `key`, `object`) => `unknown` | 中间路径不存在或不是容器时调用 |

## Returns

`T`

原对象
