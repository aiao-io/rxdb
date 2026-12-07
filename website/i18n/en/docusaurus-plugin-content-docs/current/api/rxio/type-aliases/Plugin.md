---
sidebar_label: 'Plugin⟨Options⟩'
---

# Plugin`<Options>`

```ts
type Plugin<Options> = (rxDB, options?) => IRxDBPlugin;
```

Defined in: [rxio/src/rxio-plugin.ts:201](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-plugin.ts#L201)

RxDB 插件

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-options"></a> `Options` | `never`      |

## Parameters

| Parameter  | Type                                |
| ---------- | ----------------------------------- |
| `rxDB`     | [`RxDB`](/api/rxio/classes/RxDB.md) |
| `options?` | `Options`                           |

## Returns

[`IRxDBPlugin`](/api/rxio/interfaces/IRxDBPlugin.md)
