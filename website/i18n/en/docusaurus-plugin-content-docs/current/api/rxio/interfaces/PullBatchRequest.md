# PullBatchRequest

Defined in: [rxio/src/rxio-adapter.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L37)

一次批量拉取里针对**单个实体**的水位线请求

## Remarks

之所以按实体各带一个 `sinceId` 而不是全库共用一个：变更日志是全局单调 id，
但各实体的同步进度并不齐平（有的表刚建、有的已经追到最新）。共用最小水位
会把已经拿过的变更重新下载一遍，共用最大水位则会漏掉落后表的变更。

`namespace` 省略时由适配器按当前库的默认命名空间解析。

## Properties

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/rxio-adapter.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L39)

---

### namespace? \{#namespace\}

```ts
namespace?: string;
```

Defined in: [rxio/src/rxio-adapter.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L38)

---

### sinceId \{#sinceid\}

```ts
sinceId: number;
```

Defined in: [rxio/src/rxio-adapter.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L40)
