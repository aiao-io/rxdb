# UrlFormat

Defined in: [rxio/src/entity/cascade-options.interface.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/cascade-options.interface.ts#L50)

URL。

## Remarks

`schemes` 中每项必须匹配 `/^[A-Za-z][A-Za-z0-9+.-]*$/`（不带冒号）。

## Properties

### kind \{#kind\}

```ts
kind: 'url';
```

Defined in: [rxio/src/entity/cascade-options.interface.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/cascade-options.interface.ts#L51)

---

### schemes? \{#schemes\}

```ts
schemes?: readonly string[];
```

Defined in: [rxio/src/entity/cascade-options.interface.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/cascade-options.interface.ts#L52)
