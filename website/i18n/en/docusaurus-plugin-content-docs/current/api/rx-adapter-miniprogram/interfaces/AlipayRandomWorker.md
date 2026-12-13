# AlipayRandomWorker

Defined in: [rx-adapter-miniprogram/src/hosts/alipay-api.ts:45](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/hosts/alipay-api.ts#L45)

`my.createWorker('workers/index.js', { useExperimentalWorker: true })` 返回的 Worker；消息是普通对象。

Worker 脚本用包里的 `@aiao/rx-adapter-miniprogram/alipay-random-worker.js`。

## Methods

### onMessage() \{#onmessage\}

```ts
onMessage(listener): void;
```

Defined in: [rx-adapter-miniprogram/src/hosts/alipay-api.ts:47](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/hosts/alipay-api.ts#L47)

#### Parameters

| Parameter  | Type                  |
| ---------- | --------------------- |
| `listener` | (`message`) => `void` |

#### Returns

`void`

---

### postMessage() \{#postmessage\}

```ts
postMessage(message): void;
```

Defined in: [rx-adapter-miniprogram/src/hosts/alipay-api.ts:46](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/hosts/alipay-api.ts#L46)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `message` | `object` |

#### Returns

`void`
