# serialize()

```ts
function serialize(event, sequence): SerializedEvent;
```

Defined in: [serializer.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/serializer.ts#L222)

序列化 RxDB 事件

## Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `event`    | `object` & `Record`&lt;`string`, `unknown`&gt; |
| `sequence` | `number`                                       |

## Returns

[`SerializedEvent`](/api/rxio-devtools/interfaces/SerializedEvent.md)
