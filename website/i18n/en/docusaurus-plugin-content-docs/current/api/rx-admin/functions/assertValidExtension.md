# assertValidExtension()

```ts
function assertValidExtension(extension): void;
```

Defined in: [rx-admin/src/preferences/schema/extension.ts:39](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/preferences/schema/extension.ts#L39)

校验扩展声明本身，注册时调用，非法立即抛错。

## Parameters

| Parameter   | Type                                                                     | Description |
| ----------- | ------------------------------------------------------------------------ | ----------- |
| `extension` | [`PreferenceExtension`](/api/rx-admin/interfaces/PreferenceExtension.md) | 扩展声明。  |

## Returns

`void`

## Throws

键不合法、`select` 缺选项、`number` 范围颠倒、默认值不符合声明时。
