# decodeDesktopJsonPayload()

```ts
function decodeDesktopJsonPayload(value): unknown;
```

Defined in: [packages/rx-adapter-tauri/src/desktop-json-codec.ts:220](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-tauri/src/desktop-json-codec.ts#L220)

把 JSON 负载还原成协议使用的运行时类型。

## Parameters

| Parameter | Type      | Description             |
| --------- | --------- | ----------------------- |
| `value`   | `unknown` | `JSON.parse` 之后的负载 |

## Returns

`unknown`

含 `bigint` / `Uint8Array` / `Date` 的协议负载

## Remarks

标签形状不合法时**抛错而不是原样返回**：一个畸形的 `$bigint` 悄悄当成普通对象往上走，
最终会以「rowIds 不是 bigint 数组」的形式在离现场很远的地方炸掉。

## Throws

[AiaoRxAdapterDesktopError](/api/rx-adapter-tauri/classes/AiaoRxAdapterDesktopError.md) 标签形状非法时抛 `protocol_violation`
