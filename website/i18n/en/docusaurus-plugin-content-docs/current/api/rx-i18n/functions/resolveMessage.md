# resolveMessage()

```ts
function resolveMessage(messages, locales, namespace, key): ResolvedMessage;
```

Defined in: [rx-i18n/src/catalog.ts:55](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/catalog.ts#L55)

按语言链查找消息；同语言的层优先级由调用者合并后的行决定。

## Parameters

| Parameter   | Type                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| `messages`  | readonly [`CatalogMessage`](/api/rx-i18n/interfaces/CatalogMessage.md)[] |
| `locales`   | readonly `string`[]                                                      |
| `namespace` | `string`                                                                 |
| `key`       | `string`                                                                 |

## Returns

[`ResolvedMessage`](/api/rx-i18n/interfaces/ResolvedMessage.md)
