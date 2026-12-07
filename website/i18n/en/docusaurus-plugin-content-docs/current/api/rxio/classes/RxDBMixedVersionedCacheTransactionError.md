# RxDBMixedVersionedCacheTransactionError

Defined in: [rxio/src/RxDBError.ts:210](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L210)

一次批量修改混入了 QueryCache 实体与版本化（Full / Filter）实体。

## Remarks

两者的写语义不可调和：版本化实体写本地并进 changelog，QueryCache 实体先写远端再落可丢弃缓存。
同批执行只会得到「一半进了变更历史、一半没有」，因此在入口拒绝，由调用方分批。

`code` 而非 `name` 是本类的判别位：该字符串由 `US-306 FR-046` 指定，跨故事复用，
不得改名。它也是 `@aiao/rxio-plugin-working-tree` 那张 `CommitErrorCode` 码表里的一条——
但**本类先于那张表存在**，而且本类属于核心：核心为了一个字符串反向依赖插件，等于把
「不装插件」这件事变成不可能。所以这里写字面量，不从码表取。

两边不会漂：那张码表是 const 对象不是 `enum`（它的

## Fileoverview

自陈，正是为了迁就本类
早就在用的裸字面量），成员的静态类型就是普通字符串字面量，于是两侧逐值兼容；且码表那侧
有一条钉死键值逐字相同的测试。

其余各包的新错误仍按「类名主判别」，不要照抄本类。

## Extends

- [`RxDBError`](/api/rxio/classes/RxDBError.md)

## Extended by

- [`MixedVersionedCacheTransactionError`](/api/rxio-plugin-working-tree/classes/MixedVersionedCacheTransactionError.md)

## Constructors

### Constructor

```ts
new RxDBMixedVersionedCacheTransactionError(cacheEntities, versionedEntities): RxDBMixedVersionedCacheTransactionError;
```

Defined in: [rxio/src/RxDBError.ts:214](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L214)

#### Parameters

| Parameter           | Type                | Description                  |
| ------------------- | ------------------- | ---------------------------- |
| `cacheEntities`     | readonly `string`[] | 本批中走 QueryCache 的实体名 |
| `versionedEntities` | readonly `string`[] | 本批中走版本化同步的实体名   |

#### Returns

`RxDBMixedVersionedCacheTransactionError`

#### Overrides

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`constructor`](/api/rxio/classes/RxDBError.md#constructor)

## Properties

### cacheEntities \{#cacheentities\}

```ts
readonly cacheEntities: readonly string[];
```

Defined in: [rxio/src/RxDBError.ts:216](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L216)

本批中走 QueryCache 的实体名

---

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`cause`](/api/rxio/classes/RxDBError.md#cause)

---

### code \{#code\}

```ts
readonly code: "mixed_versioned_cache_transaction" = 'mixed_versioned_cache_transaction';
```

Defined in: [rxio/src/RxDBError.ts:212](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L212)

US-306 FR-046 指定的稳定错误码；写字面量而非取自码表的理由见本类

#### Remarks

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

### versionedEntities \{#versionedentities\}

```ts
readonly versionedEntities: readonly string[];
```

Defined in: [rxio/src/RxDBError.ts:218](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L218)

本批中走版本化同步的实体名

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
