# DevToolsPanelDownloadRequest

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L109)

一次下载调用的入参。

## Properties

### params \{#params\}

```ts
readonly params: (requestId) => unknown;
```

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:120](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L120)

构造 `files.download` 请求的 `params`。

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `requestId` | `string` |

#### Returns

`unknown`

#### Remarks

与 [DevToolsPanelUploadRequest.params](/api/rx-devtools/interfaces/DevToolsPanelUploadRequest.md#params) 同构，只是这次穿过去的是 `requestId`：
connector 侧的 `createChunkSource(requestId)` 只拿得到它，provider 想知道要读哪个文件，
唯一的机会就是从 download 请求的 params 里拿到这同一个 ID。

它抛出时 `download()` 原样 reject，登记照常拆掉——与 [DevToolsPanelUploadRequest.params](/api/rx-devtools/interfaces/DevToolsPanelUploadRequest.md#params) 同。

---

### sink \{#sink\}

```ts
readonly sink: DevToolsChunkSink;
```

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:122](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L122)

字节下沉口；只有完整收完才会被 `commit`，其余终态一律 `discard`。
