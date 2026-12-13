# ExistingBomKeySets

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:316](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L316)

库内已有的自然键集（按层；由事务门面用 [naturalKeyFor](/api/rx-plugin-bom/functions/naturalKeyFor.md) 构造，保证同口径）。

## Properties

### consumeOccurrences? \{#consumeoccurrences\}

```ts
consumeOccurrences?: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:324](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L324)

消耗边的发生项键；未提供时沿用 occurrences 的既有判环合同。

---

### headers \{#headers\}

```ts
headers: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:319](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L319)

---

### items \{#items\}

```ts
items: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:317](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L317)

---

### lines \{#lines\}

```ts
lines: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:320](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L320)

---

### occurrences \{#occurrences\}

```ts
occurrences: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:322](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L322)

全部发生项，供位号与工序分摊核对父依赖。

---

### revisions \{#revisions\}

```ts
revisions: Set<string>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:318](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L318)
