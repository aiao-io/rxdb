# authorizeOperation()

```ts
function authorizeOperation(input): DevToolsAuthorization;
```

Defined in: [packages/rx-devtools/src/v2/authorization.ts:172](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/authorization.ts#L172)

对一次操作请求做三层授权。

## Parameters

| Parameter | Type                                                                                      | Description                    |
| --------- | ----------------------------------------------------------------------------------------- | ------------------------------ |
| `input`   | [`DevToolsAuthorizationInput`](/api/rx-devtools/interfaces/DevToolsAuthorizationInput.md) | 本地配置与被请求的领域、操作。 |

## Returns

[`DevToolsAuthorization`](/api/rx-devtools/type-aliases/DevToolsAuthorization.md)

三种结论之一。

## Remarks

判定顺序固定为 capability → descriptor → mutationPolicy，且**未登记的操作按最严处理**
（静默丢弃）：类型系统挡不住 wire 上的任意字符串，此时默认放行是最坏的默认值。
