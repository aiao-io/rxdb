# SaveTaskDraftResult

```ts
type SaveTaskDraftResult =
  | {
      kind: 'saved';
      task: InstanceType<typeof Task>;
    }
  | {
      kind: 'unchanged';
    };
```

Defined in: [rxio-plugin-board/dist/detail-service.d.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/detail-service.d.ts#L31)

保存结果：已写入（带重查后的任务）或内容未变零写。
