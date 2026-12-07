# RichTextFormat

Defined in: [rxio/src/entity/cascade-options.interface.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/cascade-options.interface.ts#L39)

富文本。

## Remarks

通信格式必须是 `text/markdown` 或 `text/html`；禁止把编辑器私有 JSON 当作公共协议。
本层只做无损透传，不做净化，也不承诺内容安全。

## Properties

### contentType \{#contenttype\}

```ts
contentType: 'text/html' | 'text/markdown';
```

Defined in: [rxio/src/entity/cascade-options.interface.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/cascade-options.interface.ts#L41)

---

### kind \{#kind\}

```ts
kind: 'richText';
```

Defined in: [rxio/src/entity/cascade-options.interface.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/cascade-options.interface.ts#L40)
