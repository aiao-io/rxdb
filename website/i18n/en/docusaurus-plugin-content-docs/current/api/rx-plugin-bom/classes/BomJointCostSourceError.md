# BomJointCostSourceError

Defined in: [rx-plugin-bom/src/quantity/joint-cost-error.ts:4](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/joint-cost-error.ts#L4)

联产来源没有显式裁决或选择与当前解析上下文不符。

## Extends

- [`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md)

## Constructors

### Constructor

```ts
new BomJointCostSourceError(
   outputRevisionId,
   candidates,
   selected
): BomJointCostSourceError;
```

Defined in: [rx-plugin-bom/src/quantity/joint-cost-error.ts:7](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/joint-cost-error.ts#L7)

#### Parameters

| Parameter          | Type                    |
| ------------------ | ----------------------- |
| `outputRevisionId` | `string`                |
| `candidates`       | readonly `string`[]     |
| `selected`         | `string` \| `undefined` |

#### Returns

`BomJointCostSourceError`

#### Overrides

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`constructor`](/api/rx-plugin-bom/classes/BomCostError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`cause`](/api/rx-plugin-bom/classes/BomCostError.md#cause)

---

### code \{#code\}

```ts
readonly code: "BOM_JOINT_COST_SOURCE" = 'BOM_JOINT_COST_SOURCE';
```

Defined in: [rx-plugin-bom/src/quantity/joint-cost-error.ts:5](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/joint-cost-error.ts#L5)

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`message`](/api/rx-plugin-bom/classes/BomCostError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`name`](/api/rx-plugin-bom/classes/BomCostError.md#name)

---

### payload \{#payload\}

```ts
readonly payload: object;
```

Defined in: [rx-plugin-bom/src/quantity/joint-cost-error.ts:6](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/joint-cost-error.ts#L6)

#### candidates

```ts
candidates: readonly string[];
```

#### outputRevisionId

```ts
outputRevisionId: string;
```

#### selected

```ts
selected: string | null;
```

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`stack`](/api/rx-plugin-bom/classes/BomCostError.md#stack)

---

### subject \{#subject\}

```ts
readonly subject: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost-error.ts:5](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost-error.ts#L5)

违约的头/发生项/工序标识。

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`subject`](/api/rx-plugin-bom/classes/BomCostError.md#subject)

---

### stackTraceLimit \{#stacktracelimit\}

```ts
static stackTraceLimit: number;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:67](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L67)

The `Error.stackTraceLimit` property specifies the number of stack frames
collected by a stack trace (whether generated by `new Error().stack` or
`Error.captureStackTrace(obj)`).

The default value is `10` but may be set to any valid JavaScript number. Changes
will affect any stack trace captured _after_ the value has been changed.

If set to a non-number value, or set to a negative number, stack traces will
not capture any frames.

#### Inherited from

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`stackTraceLimit`](/api/rx-plugin-bom/classes/BomCostError.md#stacktracelimit)

## Methods

### captureStackTrace() \{#capturestacktrace\}

```ts
static captureStackTrace(targetObject, constructorOpt?): void;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:51](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L51)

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

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`captureStackTrace`](/api/rx-plugin-bom/classes/BomCostError.md#capturestacktrace)

---

### prepareStackTrace() \{#preparestacktrace\}

```ts
static prepareStackTrace(err, stackTraces): any;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:55](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L55)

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

[`BomCostError`](/api/rx-plugin-bom/classes/BomCostError.md).[`prepareStackTrace`](/api/rx-plugin-bom/classes/BomCostError.md#preparestacktrace)
