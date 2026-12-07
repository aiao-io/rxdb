# RxDBBackupArchiveWriter

Defined in: [rxio/src/backup/backup-archive.ts:136](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L136)

流式归档写入器。

## Remarks

调用顺序固定：[writeManifest](#writemanifest) → 若干（[beginEntry](#beginentry) → [writeData](#writedata)*）→ [finish](#finish)。
违反顺序、路径不安全或写入字节与声明不符都报 `invalid_state`——这些是生产方的 bug，
不能写出一个读取方必然拒绝的归档。写入器不关闭底层流，`close()` / `abort()` 由调用方决定。
任何一步失败后写入器作废，后续调用一律 `invalid_state`。

## Example

```typescript
const writer = new RxDBBackupArchiveWriter(sink.getWriter(), signal);
await writer.writeManifest(manifest);
await writer.beginEntry({ path: 'PG_VERSION', kind: 'file', size: bytes.length });
await writer.writeData(bytes);
const trailer = await writer.finish();
```

## Constructors

### Constructor

```ts
new RxDBBackupArchiveWriter(sink, signal?): RxDBBackupArchiveWriter;
```

Defined in: [rxio/src/backup/backup-archive.ts:146](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L146)

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `sink`    | `WritableStreamDefaultWriter`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt; |
| `signal?` | `AbortSignal`                                                              |

#### Returns

`RxDBBackupArchiveWriter`

## Methods

### beginEntry() \{#beginentry\}

```ts
beginEntry(header): Promise<void>;
```

Defined in: [rxio/src/backup/backup-archive.ts:171](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L171)

开始一个条目。上一个文件必须已写满声明的字节数。

#### Parameters

| Parameter | Type                                                                     | Description |
| --------- | ------------------------------------------------------------------------ | ----------- |
| `header`  | [`RxDBBackupEntryHeader`](/api/rxio/interfaces/RxDBBackupEntryHeader.md) | 条目头      |

#### Returns

`Promise`&lt;`void`&gt;

---

### finish() \{#finish\}

```ts
finish(): Promise<RxDBBackupTrailer>;
```

Defined in: [rxio/src/backup/backup-archive.ts:210](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L210)

写结束标记。结束标记本身不进摘要。

#### Returns

`Promise`&lt;[`RxDBBackupTrailer`](/api/rxio/interfaces/RxDBBackupTrailer.md)&gt;

结束标记内容

---

### writeData() \{#writedata\}

```ts
writeData(bytes): Promise<void>;
```

Defined in: [rxio/src/backup/backup-archive.ts:193](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L193)

写当前文件的一段数据；超过 [RXIO\_BACKUP\_CHUNK\_SIZE](/api/rxio/variables/RXIO_BACKUP_CHUNK_SIZE.md) 的输入会被切成多帧。
输入缓冲区只读不改，返回后调用方可以复用。

#### Parameters

| Parameter | Type         | Description |
| --------- | ------------ | ----------- |
| `bytes`   | `Uint8Array` | 数据        |

#### Returns

`Promise`&lt;`void`&gt;

---

### writeManifest() \{#writemanifest\}

```ts
writeManifest(manifest): Promise<void>;
```

Defined in: [rxio/src/backup/backup-archive.ts:156](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L156)

写魔数与 manifest。必须是第一次调用。

#### Parameters

| Parameter  | Type                                                               | Description |
| ---------- | ------------------------------------------------------------------ | ----------- |
| `manifest` | [`RxDBBackupManifest`](/api/rxio/interfaces/RxDBBackupManifest.md) | 归档元数据  |

#### Returns

`Promise`&lt;`void`&gt;
