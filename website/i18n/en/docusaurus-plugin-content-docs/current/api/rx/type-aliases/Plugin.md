---
sidebar_label: 'Plugin⟨Options⟩'
---

# Plugin`<Options>`

```ts
type Plugin<Options> = (aiaoRx, options?) => IAiaoRxPlugin;
```

Defined in: [packages/rx/src/rx-plugin.ts:201](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-plugin.ts#L201)

AiaoRx 插件

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-options"></a> `Options` | `never`      |

## Parameters

| Parameter  | Type                                  |
| ---------- | ------------------------------------- |
| `aiaoRx`   | [`AiaoRx`](/api/rx/classes/AiaoRx.md) |
| `options?` | `Options`                             |

## Returns

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md)
