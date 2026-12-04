# RxDBBackupArchiveItem

```ts
type RxDBBackupArchiveItem =
  | {
      header: RxDBBackupEntryHeader;
      type: 'entry';
    }
  | {
      bytes: Uint8Array;
      type: 'data';
    }
  | {
      trailer: RxDBBackupTrailer;
      type: 'end';
    };
```

Defined in: [rx/src/backup/backup-archive.ts:47](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/backup/backup-archive.ts#L47)

[RxDBBackupArchiveReader.next](/api/rx/classes/RxDBBackupArchiveReader.md#next) 的产出。

## Remarks

文件条目之后紧跟若干 `data`，字节数之和等于头里声明的 `size`；`end` 只在结束标记与摘要都校验
通过、且其后再无字节时产出。
