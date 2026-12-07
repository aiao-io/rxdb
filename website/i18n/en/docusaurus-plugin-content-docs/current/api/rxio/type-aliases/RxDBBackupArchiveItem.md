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

Defined in: [rxio/src/backup/backup-archive.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L47)

[RxDBBackupArchiveReader.next](/api/rxio/classes/RxDBBackupArchiveReader.md#next) 的产出。

## Remarks

文件条目之后紧跟若干 `data`，字节数之和等于头里声明的 `size`；`end` 只在结束标记与摘要都校验
通过、且其后再无字节时产出。
