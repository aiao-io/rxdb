# RxDBConstraintDriftError

Defined in: [rx/src/RxDBError.ts:460](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L460)

已有表上的存储约束与实体元数据声明不一致（US-030，`init()` 时抛出）。

## Remarks

漂移检查是只读比对：元数据确定性生成的约束名集合与数据库目录里实际的同类对象集合，
缺失与多余分别列出。比对纳入：`ck_` CHECK、`uq_` 条件唯一索引、`ex_` 区间排他
（PG 是 `EXCLUDE` 约束，SQLite 是它的 `_i` / `_u` 两个触发器）、`gc_` 生成列与 `sx_` 高级索引。
不自动补建——补建由用户写进 `migrations`，它恰好排在漂移检查之前执行；用户迁移补上后再
`init()` 即通过（AC#10）。这些前缀是托管对象的保留命名空间：库里未声明的同前缀对象（包括
用户自建的存量列 / 索引）一律算多余，消息会点名前缀并给出改名、删除或补声明的处理方式。

外键约束、`idx_` 普通索引、系统 CRUD 触发器与 FTS 触发器都不在比对范围（AC#16）。

## Example

```typescript
try {
  await rxdb.connect('local');
} catch (error) {
  if (error instanceof RxDBConstraintDriftError) {
    console.error('缺失:', error.missing, '多余:', error.extra);
  } else {
    throw error;
  }
}
```

## Extends

- [`RxDBError`](/api/rx/classes/RxDBError.md)

## Constructors

### Constructor

```ts
new RxDBConstraintDriftError(
   entity,
   tableName,
   missing,
   extra,
   tableMissing?,
   changed?
): RxDBConstraintDriftError;
```

Defined in: [rx/src/RxDBError.ts:463](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L463)

#### Parameters

| Parameter       | Type                | Default value | Description                                                  |
| --------------- | ------------------- | ------------- | ------------------------------------------------------------ |
| `entity`        | `string`            | `undefined`   | 发生漂移的实体名（元数据里的 `name`）                        |
| `tableName`     | `string`            | `undefined`   | 发生漂移的表名（元数据里的 `tableName`）                     |
| `missing`       | readonly `string`[] | `undefined`   | 元数据声明了、库里没有的约束名                               |
| `extra`         | readonly `string`[] | `undefined`   | 库里存在、元数据没声明的约束名                               |
| `tableMissing?` | `boolean`           | `false`       | 表本身在目录里不存在（缺表），与「有表但约束不一致」分开点名 |
| `changed?`      | readonly `string`[] | `[]`          | 名称相同但实际列、表达式、方法或生成模式不符的存储对象       |

#### Returns

`RxDBConstraintDriftError`

#### Overrides

[`RxDBError`](/api/rx/classes/RxDBError.md).[`constructor`](/api/rx/classes/RxDBError.md#constructor)

## Properties

### cause? \{#cause\}

```ts
cause?: unknown;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es2022.error.d.ts:24](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es2022.error.d.ts#L24)

#### Inherited from

[`RxDBError`](/api/rx/classes/RxDBError.md).[`cause`](/api/rx/classes/RxDBError.md#cause)

---

### changed \{#changed\}

```ts
readonly changed: readonly string[] = [];
```

Defined in: [rx/src/RxDBError.ts:475](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L475)

名称相同但实际列、表达式、方法或生成模式不符的存储对象

---

### code \{#code\}

```ts
readonly code: "RX_CONSTRAINT_DRIFT";
```

Defined in: [rx/src/RxDBError.ts:461](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L461)

---

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rx/src/RxDBError.ts:465](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L465)

发生漂移的实体名（元数据里的 `name`）

---

### extra \{#extra\}

```ts
readonly extra: readonly string[];
```

Defined in: [rx/src/RxDBError.ts:471](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L471)

库里存在、元数据没声明的约束名

---

### message \{#message\}

```ts
message: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1075](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1075)

#### Inherited from

[`RxDBError`](/api/rx/classes/RxDBError.md).[`message`](/api/rx/classes/RxDBError.md#message)

---

### missing \{#missing\}

```ts
readonly missing: readonly string[];
```

Defined in: [rx/src/RxDBError.ts:469](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L469)

元数据声明了、库里没有的约束名

---

### name \{#name\}

```ts
name: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1074](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1074)

#### Inherited from

[`RxDBError`](/api/rx/classes/RxDBError.md).[`name`](/api/rx/classes/RxDBError.md#name)

---

### stack? \{#stack\}

```ts
stack?: string;
```

Defined in: [node\_modules/.pnpm/typescript@6.0.3\_patch\_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node\_modules/typescript/lib/lib.es5.d.ts:1076](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/node_modules/.pnpm/typescript@6.0.3_patch_hash=ef3c2292deb88eb14130359d5acc1febc0226af46b7b945db6c7250c6cb4efbb/node_modules/typescript/lib/lib.es5.d.ts#L1076)

#### Inherited from

[`RxDBError`](/api/rx/classes/RxDBError.md).[`stack`](/api/rx/classes/RxDBError.md#stack)

---

### tableMissing \{#tablemissing\}

```ts
readonly tableMissing: boolean = false;
```

Defined in: [rx/src/RxDBError.ts:473](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L473)

表本身在目录里不存在（缺表），与「有表但约束不一致」分开点名

---

### tableName \{#tablename\}

```ts
readonly tableName: string;
```

Defined in: [rx/src/RxDBError.ts:467](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/RxDBError.ts#L467)

发生漂移的表名（元数据里的 `tableName`）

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

[`RxDBError`](/api/rx/classes/RxDBError.md).[`stackTraceLimit`](/api/rx/classes/RxDBError.md#stacktracelimit)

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

[`RxDBError`](/api/rx/classes/RxDBError.md).[`captureStackTrace`](/api/rx/classes/RxDBError.md#capturestacktrace)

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

[`RxDBError`](/api/rx/classes/RxDBError.md).[`prepareStackTrace`](/api/rx/classes/RxDBError.md#preparestacktrace)
