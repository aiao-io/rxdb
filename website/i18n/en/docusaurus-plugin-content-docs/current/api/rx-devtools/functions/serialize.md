# serialize()

```ts
function serialize(event, sequence): SerializedEvent;
```

Defined in: [rx-devtools/src/serializer.ts:222](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/serializer.ts#L222)

序列化 RxDB 事件

## Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `event`    | `object` & `Record`&lt;`string`, `unknown`&gt; |
| `sequence` | `number`                                       |

## Returns

[`SerializedEvent`](/api/rx-devtools/interfaces/SerializedEvent.md)
