# WorkingTreeEntryCountMismatchError

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L86)

冗余列与实际条目行数对不上。

## Remarks

**不发明第十个 `CommitErrorCode`**：`contracts/core-api.md` §7 那张表是封闭的，
而这条不是某个命令的失败出口，是「库里两份真相对不上」的现场——与 cold-replay 的
`WorkingTreeReplayCorruptionError` 同类。判别位给 `name` 与三个事实字段。

## Extends

- [`RxDBError`](/api/rxio/classes/RxDBError.md)

## Constructors

### Constructor

```ts
new WorkingTreeEntryCountMismatchError(
   branchId,
   expected,
   actual
): WorkingTreeEntryCountMismatchError;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L94)

只由 [assertWorkingTreeEntryCountIntact](/api/rxio-plugin-working-tree/functions/assertWorkingTreeEntryCountIntact.md) 构造；两个偏差方向都走这里。

#### Parameters

| Parameter  | Type     | Description        |
| ---------- | -------- | ------------------ |
| `branchId` | `string` | 出问题的分支       |
| `expected` | `number` | 冗余列说的数       |
| `actual`   | `number` | 条目表里真实的行数 |

#### Returns

`WorkingTreeEntryCountMismatchError`

#### Remarks

三个参数都是**事实**而不是结论：不预先算差值，也不带方向标记——算了的话「正号表示哪边多」
就成了第四个要在读写两侧对齐的约定，而 `expected` / `actual` 摆在那里谁都不会读反。

#### Overrides

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`constructor`](/api/rxio/classes/RxDBError.md#constructor)

## Properties

### actual \{#actual\}

```ts
readonly actual: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L100)

条目表里真实的行数

---

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L96)

出问题的分支

---

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`cause`](/api/rxio/classes/RxDBError.md#cause)

---

### expected \{#expected\}

```ts
readonly expected: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L98)

冗余列说的数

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
