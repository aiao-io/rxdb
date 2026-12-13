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

Defined in: [rx-plugin-board/src/detail-service.ts:43](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/detail-service.ts#L43)

保存结果：已写入（带重查后的任务）或内容未变零写。
