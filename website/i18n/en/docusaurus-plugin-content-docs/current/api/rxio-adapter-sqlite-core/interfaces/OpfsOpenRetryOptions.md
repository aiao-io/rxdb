# OpfsOpenRetryOptions

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L37)

[openOpfsWithRetry](/api/rxio-adapter-sqlite-core/functions/openOpfsWithRetry.md) 的选项。

## Properties

### delaysMs? \{#delaysms\}

```ts
readonly delaysMs?: readonly number[];
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L43)

退避时长序列，默认 50 毫秒起逐次翻倍的六档（合计约 3 秒）

---

### fileName \{#filename\}

```ts
readonly fileName: string;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L39)

错误信息里点名的库文件

---

### isAccessHandleBusy \{#isaccesshandlebusy\}

```ts
readonly isAccessHandleBusy: () => Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L41)

库文件的同步访问句柄此刻是否被别的上下文占用

#### Returns

`Promise`&lt;`boolean`&gt;

---

### sleep? \{#sleep\}

```ts
readonly sleep?: (ms) => Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L45)

等待的实现，测试注入

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `ms`      | `number` |

#### Returns

`Promise`&lt;`void`&gt;
