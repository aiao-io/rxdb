# BomConfigSyntaxError

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:40](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L40)

选择条件语法错误（US-517 AC#5）：不合最小语法，点名行 / 列与原因。

## Remarks

是 [BomConfigError](/api/rx-plugin-bom/classes/BomConfigError.md) 的子类——保存期校验的调用方抓一个基类即可覆盖两类违约。

## Extends

- [`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md)

## Constructors

### Constructor

```ts
new BomConfigSyntaxError(
   expression,
   offset,
   detail
): BomConfigSyntaxError;
```

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:41](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L41)

#### Parameters

| Parameter    | Type     | Description                              |
| ------------ | -------- | ---------------------------------------- |
| `expression` | `string` | 出错的表达式原文。                       |
| `offset`     | `number` | 出错位置（字符偏移，按 UTF-16 码元计）。 |
| `detail`     | `string` | 语法错误说明。                           |

#### Returns

`BomConfigSyntaxError`

#### Overrides

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`constructor`](/api/rx-plugin-bom/classes/BomConfigError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`cause`](/api/rx-plugin-bom/classes/BomConfigError.md#cause)

---

### detail \{#detail\}

```ts
readonly detail: string;
```

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:47](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L47)

语法错误说明。

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`detail`](/api/rx-plugin-bom/classes/BomConfigError.md#detail)

---

### expression \{#expression\}

```ts
readonly expression: string;
```

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:43](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L43)

出错的表达式原文。

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`message`](/api/rx-plugin-bom/classes/BomConfigError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`name`](/api/rx-plugin-bom/classes/BomConfigError.md#name)

---

### offset \{#offset\}

```ts
readonly offset: number;
```

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:45](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L45)

出错位置（字符偏移，按 UTF-16 码元计）。

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`stack`](/api/rx-plugin-bom/classes/BomConfigError.md#stack)

---

### subject \{#subject\}

```ts
readonly subject: string;
```

Defined in: [rx-plugin-bom/src/resolve/config-condition.ts:26](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/config-condition.ts#L26)

违约点（如「条件 颜色=红」）。

#### Inherited from

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`subject`](/api/rx-plugin-bom/classes/BomConfigError.md#subject)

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

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`stackTraceLimit`](/api/rx-plugin-bom/classes/BomConfigError.md#stacktracelimit)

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

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`captureStackTrace`](/api/rx-plugin-bom/classes/BomConfigError.md#capturestacktrace)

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

[`BomConfigError`](/api/rx-plugin-bom/classes/BomConfigError.md).[`prepareStackTrace`](/api/rx-plugin-bom/classes/BomConfigError.md#preparestacktrace)
