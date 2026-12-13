# ResolutionManifest

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L97)

解析 manifest：命中的头、发生项 ID、每条发生项解析所得子件修订与上下文。

## Properties

### childRevisions \{#childrevisions\}

```ts
childRevisions: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L104)

每条发生项解析所得的子件修订（子件没有 BOM 头也记）。

#### childItemId

```ts
childItemId: string;
```

#### occurrenceId

```ts
occurrenceId: string;
```

#### revisionId

```ts
revisionId: string;
```

---

### context \{#context\}

```ts
context: ResolutionContext;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L98)

---

### headerIds \{#headerids\}

```ts
headerIds: string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L101)

---

### occurrenceIds \{#occurrenceids\}

```ts
occurrenceIds: string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L102)

---

### parentItemId \{#parentitemid\}

```ts
parentItemId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:99](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L99)

---

### parentRevisionId \{#parentrevisionid\}

```ts
parentRevisionId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L100)

---

### unresolved \{#unresolved\}

```ts
unresolved: UnresolvedAlternative[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L105)
