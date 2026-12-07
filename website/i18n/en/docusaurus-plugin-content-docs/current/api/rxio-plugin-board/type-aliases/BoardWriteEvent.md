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

Defined in: [rxio-plugin-board/src/write-notifier.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/write-notifier.ts#L11)

写入状态机事件：移动与本列排序的落库结果（成功已提交 / 失败带原因）。
