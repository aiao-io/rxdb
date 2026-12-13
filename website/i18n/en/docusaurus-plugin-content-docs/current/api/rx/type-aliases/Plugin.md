---
sidebar_label: 'Plugin⟨Options⟩'
---

# Plugin`<Options>`

```ts
type Plugin<Options> = (rxDB, options?) => IRxDBPlugin;
```

Defined in: [rx/src/rx-plugin.ts:201](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-plugin.ts#L201)

RxDB 插件

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-options"></a> `Options` | `never`      |

## Parameters

| Parameter  | Type                              |
| ---------- | --------------------------------- |
| `rxDB`     | [`RxDB`](/api/rx/classes/RxDB.md) |
| `options?` | `Options`                         |

## Returns

[`IRxDBPlugin`](/api/rx/interfaces/IRxDBPlugin.md)
