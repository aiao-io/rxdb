# isStorageNotFoundError()

```ts
function isStorageNotFoundError(error): boolean;
```

Defined in: [packages/rx-plugin-storage/src/filesystem/storage-filesystem.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/filesystem/storage-filesystem.ts#L181)

判断错误是否表示「目标不存在」。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

## Returns

`boolean`

## Remarks

同时接受 `DOMException` 与结构相同的普通对象：跨 IPC 还原的错误不是 `DOMException`
实例，只靠 `instanceof` 判定会把「文件不存在」误当成真实故障，进而触发不必要的回滚。
