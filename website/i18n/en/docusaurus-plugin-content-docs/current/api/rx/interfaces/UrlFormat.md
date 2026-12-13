# UrlFormat

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L50)

URL。

## Remarks

`schemes` 中每项必须匹配 `/^[A-Za-z][A-Za-z0-9+.-]*$/`（不带冒号）。

## Properties

### kind \{#kind\}

```ts
kind: 'url';
```

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L51)

---

### schemes? \{#schemes\}

```ts
schemes?: readonly string[];
```

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L52)
