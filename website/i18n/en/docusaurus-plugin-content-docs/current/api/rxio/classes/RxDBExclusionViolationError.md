# RxDBExclusionViolationError

Defined in: [rxio/src/RxDBError.ts:399](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L399)

一次写入与已有行违反了实体元数据声明的区间排他约束（US-030 阶段 C）。

## Remarks

两个后端归一为**同一个错误类**：PG 识别 SQLSTATE `23P01`（`EXCLUDE USING gist`），
SQLite 识别排他触发器的 `rxdb:exclusion_violation:<约束名>:` 消息；直连 SQL 的写入
拿不到本类，只拿到原生消息。

`ranges` 逐维给出**双方**区间：本次写入行（`incoming`）与已有冲突行（`existing`），端点取自
PG 的 `DETAIL` 或触发器消息，`null` 即该侧无界。后端没有回报冲突键时（PGlite 的 worker
模式只回传错误消息文本）`ranges` 为空，约束名仍然准确。

## Example

```typescript
try {
  await rxdb.entityManager.save(occurrence);
} catch (error) {
  if (error instanceof RxDBExclusionViolationError) {
    console.error(`${error.entity} 违反排他约束 ${error.constraint}:`, error.ranges);
  } else {
    throw error;
  }
}
```

## Extends

- [`RxDBError`](/api/rxio/classes/RxDBError.md)

## Constructors

### Constructor

```ts
new RxDBExclusionViolationError(
   entity,
   constraint,
   ranges,
   cause?
): RxDBExclusionViolationError;
```

Defined in: [rxio/src/RxDBError.ts:402](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L402)

#### Parameters

| Parameter    | Type                                                                                  | Description                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `entity`     | `string`                                                                              | 违反约束的实体名（元数据里的 `name`）                                                                               |
| `constraint` | `string`                                                                              | 约束名（`ex_` 起头的确定性名）                                                                                      |
| `ranges`     | readonly [`ExclusionRangeConflict`](/api/rxio/interfaces/ExclusionRangeConflict.md)[] | 逐维的双方区间；后端没有回报冲突键时为空                                                                            |
| `cause?`     | `unknown`                                                                             | 适配器抛出的原始违约错误（仓库 `cause` 惯例，见 [RxDBPartialSyncError](/api/rxio/classes/RxDBPartialSyncError.md)） |

#### Returns

`RxDBExclusionViolationError`

#### Overrides

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`constructor`](/api/rxio/classes/RxDBError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
readonly cause?: unknown;
```

Defined in: [rxio/src/RxDBError.ts:410](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L410)

适配器抛出的原始违约错误（仓库 `cause` 惯例，见 [RxDBPartialSyncError](/api/rxio/classes/RxDBPartialSyncError.md)）

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`cause`](/api/rxio/classes/RxDBError.md#cause)

---

### code \{#code\}

```ts
readonly code: "RXIO_EXCLUSION_VIOLATION";
```

Defined in: [rxio/src/RxDBError.ts:400](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L400)

---

### constraint \{#constraint\}

```ts
readonly constraint: string;
```

Defined in: [rxio/src/RxDBError.ts:406](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L406)

约束名（`ex_` 起头的确定性名）

---

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio/src/RxDBError.ts:404](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L404)

违反约束的实体名（元数据里的 `name`）

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`message`](/api/rxio/classes/RxDBError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`name`](/api/rxio/classes/RxDBError.md#name)

---

### ranges \{#ranges\}

```ts
readonly ranges: readonly ExclusionRangeConflict[];
```

Defined in: [rxio/src/RxDBError.ts:408](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L408)

逐维的双方区间；后端没有回报冲突键时为空

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`stack`](/api/rxio/classes/RxDBError.md#stack)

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

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`stackTraceLimit`](/api/rxio/classes/RxDBError.md#stacktracelimit)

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

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`captureStackTrace`](/api/rxio/classes/RxDBError.md#capturestacktrace)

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

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`prepareStackTrace`](/api/rxio/classes/RxDBError.md#preparestacktrace)
