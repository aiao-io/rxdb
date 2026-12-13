# serialize()

```ts
function serialize(event, sequence): SerializedEvent;
```

Defined in: [packages/rx-devtools/src/serializer.ts:222](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/serializer.ts#L222)

序列化 AiaoRx 事件

## Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `event`    | `object` & `Record`&lt;`string`, `unknown`&gt; |
| `sequence` | `number`                                       |

## Returns

[`SerializedEvent`](/api/rx-devtools/interfaces/SerializedEvent.md)
