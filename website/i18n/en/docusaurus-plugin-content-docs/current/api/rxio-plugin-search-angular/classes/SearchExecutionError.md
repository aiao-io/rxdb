# SearchExecutionError

Defined in: [rxio-plugin-search/dist/types.d.ts:152](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L152)

运行时执行错误（SQL 失败 / 存储不可用）；可通过 [SearchHandle.retry](/api/rxio-plugin-search-angular/interfaces/SearchHandle.md#retry) 恢复。

## Extends

- [`SearchError`](/api/rxio-plugin-search/classes/SearchError.md)

## Constructors

### Constructor

```ts
new SearchExecutionError(
   message,
   cause?,
   name?
): SearchExecutionError;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:155](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L155)

#### Parameters

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `message` | `string`  | -                  |
| `cause?`  | `unknown` | 触发错误的原始异常 |
| `name?`   | `string`  | -                  |

#### Returns

`SearchExecutionError`

#### Overrides

[`SearchError`](/api/rxio-plugin-search/classes/SearchError.md).[`constructor`](/api/rxio-plugin-search/classes/SearchError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
readonly cause?: unknown;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:154](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L154)

触发错误的原始异常

#### Overrides

[`SearchError`](/api/rxio-plugin-search/classes/SearchError.md).[`cause`](/api/rxio-plugin-search/classes/SearchError.md#cause)

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`SearchError`](/api/rxio-plugin-search/classes/SearchError.md).[`message`](/api/rxio-plugin-search/classes/SearchError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`SearchError`](/api/rxio-plugin-search/classes/SearchError.md).[`name`](/api/rxio-plugin-search/classes/SearchError.md#name)

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`SearchError`](/api/rxio-plugin-search/classes/SearchError.md).[`stack`](/api/rxio-plugin-search/classes/SearchError.md#stack)
