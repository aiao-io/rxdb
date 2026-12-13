# assertValidExtension()

```ts
function assertValidExtension(extension): void;
```

Defined in: [packages/rx-admin/src/preferences/schema/extension.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/schema/extension.ts#L39)

校验扩展声明本身，注册时调用，非法立即抛错。

## Parameters

| Parameter   | Type                                                                     | Description |
| ----------- | ------------------------------------------------------------------------ | ----------- |
| `extension` | [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md) | 扩展声明。  |

## Returns

`void`

## Throws

键不合法、`select` 缺选项、`number` 范围颠倒、默认值不符合声明时。
