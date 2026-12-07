# resolveMessage()

```ts
function resolveMessage(messages, locales, namespace, key): ResolvedMessage;
```

Defined in: [catalog.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/catalog.ts#L55)

按语言链查找消息；同语言的层优先级由调用者合并后的行决定。

## Parameters

| Parameter   | Type                                                                       |
| ----------- | -------------------------------------------------------------------------- |
| `messages`  | readonly [`CatalogMessage`](/api/rxio-i18n/interfaces/CatalogMessage.md)[] |
| `locales`   | readonly `string`[]                                                        |
| `namespace` | `string`                                                                   |
| `key`       | `string`                                                                   |

## Returns

[`ResolvedMessage`](/api/rxio-i18n/interfaces/ResolvedMessage.md)
