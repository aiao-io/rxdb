# BoardWriteEvent

```ts
type BoardWriteEvent =
  | {
      kind: 'move-committed';
      taskId: string;
    }
  | {
      kind: 'move-failed';
      reason: string;
      taskId: string;
    }
  | {
      columnId: string;
      kind: 'column-move-committed';
    }
  | {
      columnId: string;
      kind: 'column-move-failed';
      reason: string;
    }
  | {
      columnId: string;
      kind: 'sort-committed';
      written: boolean;
    }
  | {
      columnId: string;
      kind: 'sort-failed';
      reason: string;
    };
```

Defined in: [rxio-plugin-board/dist/write-notifier.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/write-notifier.d.ts#L9)

写入状态机事件：移动与本列排序的落库结果（成功已提交 / 失败带原因）。
