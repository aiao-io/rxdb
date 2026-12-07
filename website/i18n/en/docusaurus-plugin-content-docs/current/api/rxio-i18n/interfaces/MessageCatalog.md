# MessageCatalog

Defined in: [catalog.ts:5](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/catalog.ts#L5)

一组属于同一语言及命名空间的 ICU 源文案。

## Properties

### locale \{#locale\}

```ts
readonly locale: string;
```

Defined in: [catalog.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/catalog.ts#L7)

BCP 47 语言标签。

---

### messages \{#messages\}

```ts
readonly messages: Readonly<Record<string, string>>;
```

Defined in: [catalog.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/catalog.ts#L11)

key 到 ICU 源文案；空字符串合法。

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [catalog.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/catalog.ts#L9)

应用或组件命名空间。
