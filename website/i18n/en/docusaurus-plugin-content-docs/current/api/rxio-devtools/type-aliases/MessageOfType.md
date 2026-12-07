---
sidebar_label: 'MessageOfType⟨T⟩'
---

# MessageOfType`<T>`

```ts
type MessageOfType<T> = Extract<
  AnyDevToolsMessage,
  {
    type: T;
  }
>;
```

Defined in: [types.ts:709](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L709)

按消息类型取出对应的消息定义。

## Type Parameters

| Type Parameter                                                                                              |
| ----------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`MessageType`](/api/rxio-devtools/type-aliases/MessageType.md) |

## Remarks

用 `Extract` 而不是 `{ [M in AnyDevToolsMessage as M['type']]: M }`：后者遇到
`DISCONNECT`（page→devtools 与 devtools→page 各一条）会因键重复只保留其中一条，
悄悄把另一个合法方向判成非法。
