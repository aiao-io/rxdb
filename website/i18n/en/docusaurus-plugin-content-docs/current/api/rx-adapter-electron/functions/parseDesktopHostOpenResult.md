# parseDesktopHostOpenResult()

```ts
function parseDesktopHostOpenResult(value): DesktopHostOpenResult;
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:481](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L481)

校验 `open` 响应。

## Parameters

| Parameter | Type      | Description           |
| --------- | --------- | --------------------- |
| `value`   | `unknown` | host 返回的未校验负载 |

## Returns

[`DesktopHostOpenResult`](/api/rx-adapter-electron/interfaces/DesktopHostOpenResult.md)

校验通过的打开结果

## Throws

形状非法或协议版本不匹配时抛 `protocol_violation`
