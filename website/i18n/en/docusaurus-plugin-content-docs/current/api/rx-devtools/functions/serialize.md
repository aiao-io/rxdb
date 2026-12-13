# serialize()

```ts
function serialize(event, sequence): SerializedEvent;
```

Defined in: [rx-devtools/src/serializer.ts:222](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/serializer.ts#L222)

序列化 RxDB 事件

## Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `event`    | `object` & `Record`&lt;`string`, `unknown`&gt; |
| `sequence` | `number`                                       |

## Returns

[`SerializedEvent`](/api/rx-devtools/interfaces/SerializedEvent.md)
