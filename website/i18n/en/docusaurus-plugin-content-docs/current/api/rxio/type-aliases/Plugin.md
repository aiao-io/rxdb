---
sidebar_label: 'Plugin⟨Options⟩'
---

# Plugin`<Options>`

```ts
type Plugin<Options> = (rxDB, options?) => IRxDBPlugin;
```

Defined in: [rxio/src/rxio-plugin.ts:201](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-plugin.ts#L201)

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
