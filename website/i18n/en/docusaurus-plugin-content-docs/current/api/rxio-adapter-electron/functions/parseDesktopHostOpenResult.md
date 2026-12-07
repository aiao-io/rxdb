# parseDesktopHostOpenResult()

```ts
function parseDesktopHostOpenResult(value): DesktopHostOpenResult;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:481](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L481)

校验 `open` 响应。

## Parameters

| Parameter | Type      | Description           |
| --------- | --------- | --------------------- |
| `value`   | `unknown` | host 返回的未校验负载 |

## Returns

[`DesktopHostOpenResult`](/api/rxio-adapter-electron/interfaces/DesktopHostOpenResult.md)

校验通过的打开结果

## Throws

形状非法或协议版本不匹配时抛 `protocol_violation`
