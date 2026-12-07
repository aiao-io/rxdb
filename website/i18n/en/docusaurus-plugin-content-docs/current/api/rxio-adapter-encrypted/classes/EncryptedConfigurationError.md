# EncryptedConfigurationError

Defined in: [rxio-adapter-encrypted/src/errors.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L104)

Schema / 初始化 / 生命周期阶段的配置错误。

## Extends

- [`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md)

## Constructors

### Constructor

```ts
new EncryptedConfigurationError(init): EncryptedConfigurationError;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:106](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L106)

#### Parameters

| Parameter | Type                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------- |
| `init`    | [`EncryptedErrorInit`](/api/rxio-adapter-encrypted/interfaces/EncryptedErrorInit.md) & `object` |

#### Returns

`EncryptedConfigurationError`

#### Overrides

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`constructor`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
readonly cause?: unknown;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L63)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`cause`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#cause)

---

### code \{#code\}

```ts
readonly code: ConfigurationCode;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:105](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L105)

#### Overrides

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`code`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#code)

---

### entity? \{#entity\}

```ts
readonly entity?: string;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L60)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`entity`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#entity)

---

### hint? \{#hint\}

```ts
readonly hint?: string;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L62)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`hint`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#hint)

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`message`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`name`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#name)

---

### property? \{#property\}

```ts
readonly property?: string;
```

Defined in: [rxio-adapter-encrypted/src/errors.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/errors.ts#L61)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`property`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#property)

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`EncryptedError`](/api/rxio-adapter-encrypted/classes/EncryptedError.md).[`stack`](/api/rxio-adapter-encrypted/classes/EncryptedError.md#stack)
