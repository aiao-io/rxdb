# serialize()

```ts
function serialize(event, sequence): SerializedEvent;
```

Defined in: [serializer.ts:222](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/serializer.ts#L222)

序列化 RxDB 事件

## Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `event`    | `object` & `Record`&lt;`string`, `unknown`&gt; |
| `sequence` | `number`                                       |

## Returns

[`SerializedEvent`](/api/rxio-devtools/interfaces/SerializedEvent.md)
