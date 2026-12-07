# RxDBChangePipelineTimeoutError

Defined in: [rxio-adapter-pglite/src/change-pipeline.types.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/change-pipeline.types.ts#L20)

PGlite 变更管道在时限内未空闲。

分支切换 / 建表后的冲刷必须等 NOTIFY 处理完，否则后续读会看到陈旧视图。

## Extends

- [`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md)

## Constructors

### Constructor

```ts
new RxDBChangePipelineTimeoutError(diagnostics, cause): RxDBChangePipelineTimeoutError;
```

Defined in: [rxio-adapter-pglite/src/change-pipeline.types.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/change-pipeline.types.ts#L23)

#### Parameters

| Parameter     | Type                                                                                                                  |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `diagnostics` | [`RxDBChangePipelineTimeoutDiagnostics`](/api/rxio-adapter-pglite/interfaces/RxDBChangePipelineTimeoutDiagnostics.md) |
| `cause`       | `Error`                                                                                                               |

#### Returns

`RxDBChangePipelineTimeoutError`

#### Overrides

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`constructor`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`cause`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#cause)

---

### code? \{#code\}

```ts
readonly code?: string;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L139)

错误代码（例如：[INVALID\_QUERY\_ERROR\_CODE](/api/rxio-adapter-pglite/variables/INVALID_QUERY_ERROR_CODE.md)、DUPLICATE_ENTITY、INVALID_SQL）

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`code`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#code)

---

### diagnostics \{#diagnostics\}

```ts
readonly diagnostics: RxDBChangePipelineTimeoutDiagnostics;
```

Defined in: [rxio-adapter-pglite/src/change-pipeline.types.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/change-pipeline.types.ts#L21)

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`message`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`name`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#name)

---

### originalError? \{#originalerror\}

```ts
readonly originalError?: Error;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:144](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L144)

原始错误对象（如果是从其他错误转换而来）

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`originalError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#originalerror)

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`stack`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#stack)

---

### stackTraceLimit \{#stacktracelimit\}

```ts
static stackTraceLimit: number;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L67)

The `Error.stackTraceLimit` property specifies the number of stack frames
collected by a stack trace (whether generated by `new Error().stack` or
`Error.captureStackTrace(obj)`).

The default value is `10` but may be set to any valid JavaScript number. Changes
will affect any stack trace captured _after_ the value has been changed.

If set to a non-number value, or set to a negative number, stack traces will
not capture any frames.

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`stackTraceLimit`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#stacktracelimit)

## Methods

### captureStackTrace() \{#capturestacktrace\}

```ts
static captureStackTrace(targetObject, constructorOpt?): void;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L51)

Creates a `.stack` property on `targetObject`, which when accessed returns
a string representing the location in the code at which
`Error.captureStackTrace()` was called.

```js
const myObject = {};
Error.captureStackTrace(myObject);
myObject.stack; // Similar to `new Error().stack`
```

The first line of the trace will be prefixed with
`${myObject.name}: ${myObject.message}`.

The optional `constructorOpt` argument accepts a function. If given, all frames
above `constructorOpt`, including `constructorOpt`, will be omitted from the
generated stack trace.

The `constructorOpt` argument is useful for hiding implementation
details of error generation from the user. For instance:

```js
function a() {
  b();
}

function b() {
  c();
}

function c() {
  // Create an error without stack trace to avoid calculating the stack trace twice.
  const { stackTraceLimit } = Error;
  Error.stackTraceLimit = 0;
  const error = new Error();
  Error.stackTraceLimit = stackTraceLimit;

  // Capture the stack trace above function b
  Error.captureStackTrace(error, b); // Neither function c, nor b is included in the stack trace
  throw error;
}

a();
```

#### Parameters

| Parameter         | Type       |
| ----------------- | ---------- |
| `targetObject`    | `object`   |
| `constructorOpt?` | `Function` |

#### Returns

`void`

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`captureStackTrace`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#capturestacktrace)

---

### prepareStackTrace() \{#preparestacktrace\}

```ts
static prepareStackTrace(err, stackTraces): any;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L55)

#### Parameters

| Parameter     | Type         |
| ------------- | ------------ |
| `err`         | `Error`      |
| `stackTraces` | `CallSite`[] |

#### Returns

`any`

#### See

https://v8.dev/docs/stack-trace-api#customizing-stack-traces

#### Inherited from

[`RxdbAdapterPGliteError`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md).[`prepareStackTrace`](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md#preparestacktrace)
