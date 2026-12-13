# EntityPropertyAccessScope

Defined in: [packages/rx/src/entity/entity-permissions.ts:79](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L79)

按行的属性取的作用域（US-029）：作用域键 = `prefix` + 行的属性值

## Extends

- `Required`&lt;[`EntityAccessScopeOptions`](/api/rx/interfaces/EntityAccessScopeOptions.md)&gt;

## Properties

### kind \{#kind\}

```ts
readonly kind: "property";
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L80)

---

### prefix \{#prefix\}

```ts
readonly prefix: string;
```

Defined in: [packages/rx/src/entity/entity-options.interface.ts:99](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-options.interface.ts#L99)

作用域键前缀，如 `'tenant:'`

#### Default

```ts
'';
```

#### Inherited from

[`EntityAccessScopeOptions`](/api/rx/interfaces/EntityAccessScopeOptions.md).[`prefix`](/api/rx/interfaces/EntityAccessScopeOptions.md#prefix)

---

### property \{#property\}

```ts
readonly property: string;
```

Defined in: [packages/rx/src/entity/entity-options.interface.ts:93](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-options.interface.ts#L93)

作用域属性名，如 `'tenantId'`

#### Inherited from

[`EntityAccessScopeOptions`](/api/rx/interfaces/EntityAccessScopeOptions.md).[`property`](/api/rx/interfaces/EntityAccessScopeOptions.md#property)
