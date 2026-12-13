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

Defined in: [packages/rx-plugin-board/src/board-read.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/board-read.ts#L19)

子集合全部就绪后才发布快照，失败保持可判别状态。
