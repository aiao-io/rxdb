# RichTextFormat

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L39)

富文本。

## Remarks

通信格式必须是 `text/markdown` 或 `text/html`；禁止把编辑器私有 JSON 当作公共协议。
本层只做无损透传，不做净化，也不承诺内容安全。

## Properties

### contentType \{#contenttype\}

```ts
contentType: 'text/html' | 'text/markdown';
```

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L41)

---

### kind \{#kind\}

```ts
kind: 'richText';
```

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L40)
