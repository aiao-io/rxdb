# BoardReadState

```ts
type BoardReadState =
  | {
      kind: 'loading';
    }
  | {
      kind: 'failed';
      message: string;
    }
  | {
      kind: 'ready';
      snapshot: BoardReadSnapshot;
    };
```

Defined in: [rxio-plugin-board/src/board-read.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L19)

子集合全部就绪后才发布快照，失败保持可判别状态。
