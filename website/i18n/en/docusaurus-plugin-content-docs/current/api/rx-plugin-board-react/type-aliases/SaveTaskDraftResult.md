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

Defined in: [rx-plugin-board/dist/detail-service.d.ts:31](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-board/dist/detail-service.d.ts#L31)

保存结果：已写入（带重查后的任务）或内容未变零写。
