# RxDBBucketCleanupBlockedError

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L25)

分区清理时有本地行删不掉：本地别的行还经外键引用着它们（US-033）

## Remarks

外键是 `RESTRICT` / `NO ACTION` 时，删被引用的行会让整个事务失败、整批回滚。清理因此只删没被引用的行，
被引用的行留在本机，原因记成这个错误进拉取结果的 `failures`，别的行与别的分区照常同步：

- 分区被撤销、换了同步规则或换了远端：留下的行连同映射与这个作用域的进度行一起留着，
  之后每次拉取都会再清一次，引用它们的行没了就删得掉；
- 拉取途中离开分区（远端删除、移出分区、不再匹配同步规则）：留下的行保留在这个分区的映射里，
  等这个分区下一次整体清理时再删。

## Example

```ts
const { failures } = await rxdb.syncManager.pull();
for (const { error } of failures) {
  if (error instanceof RxDBBucketCleanupBlockedError) {
    console.warn(`${error.entityIds.length} 行还被引用，暂时留在本机`, error.referencedBy);
  }
}
```

## Extends

- [`RxDBError`](/api/rxio/classes/RxDBError.md)

## Constructors

### Constructor

```ts
new RxDBBucketCleanupBlockedError(
   repository,
   bucket,
   entityIds,
   referencedBy
): RxDBBucketCleanupBlockedError;
```

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L26)

#### Parameters

| Parameter      | Type                                                                              | Description       |
| -------------- | --------------------------------------------------------------------------------- | ----------------- |
| `repository`   | [`RepositoryIdentifier`](/api/rxio/interfaces/RepositoryIdentifier.md)            | 要清理的仓库      |
| `bucket`       | `string`                                                                          | 要清理的分区      |
| `entityIds`    | readonly [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)[]               | 留在本机的行的 id |
| `referencedBy` | readonly [`RepositoryIdentifier`](/api/rxio/interfaces/RepositoryIdentifier.md)[] | 引用它们的仓库    |

#### Returns

`RxDBBucketCleanupBlockedError`

#### Overrides

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`constructor`](/api/rxio/classes/RxDBError.md#constructor)

## Properties

### bucket \{#bucket\}

```ts
readonly bucket: string;
```

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L30)

要清理的分区

---

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`cause`](/api/rxio/classes/RxDBError.md#cause)

---

### entityIds \{#entityids\}

```ts
readonly entityIds: readonly RxDBEntityId[];
```

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L32)

留在本机的行的 id

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`message`](/api/rxio/classes/RxDBError.md#message)

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`name`](/api/rxio/classes/RxDBError.md#name)

---

### referencedBy \{#referencedby\}

```ts
readonly referencedBy: readonly RepositoryIdentifier[];
```

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L34)

引用它们的仓库

---

### repository \{#repository\}

```ts
readonly repository: RepositoryIdentifier;
```

Defined in: [rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/bucket-cleanup-blocked-error.ts#L28)

要清理的仓库

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`RxDBError`](/api/rxio/classes/RxDBError.md).[`stack`](/api/rxio/classes/RxDBError.md#stack)

---

### stackTraceLimit \{#stacktracelimit\}

```ts
static stackTraceLimit: number;
```

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L67)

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

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L51)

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

Defined in: [node\_modules/.pnpm/@types+node@26.6.11/node\_modules/@types/node/globals.d.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@types+node@26.6.11/node_modules/@types/node/globals.d.ts#L55)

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
