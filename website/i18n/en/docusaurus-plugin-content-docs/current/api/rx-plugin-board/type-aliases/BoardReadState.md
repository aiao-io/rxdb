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

Defined in: [rx-plugin-board/src/board-read.ts:19](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/board-read.ts#L19)

子集合全部就绪后才发布快照，失败保持可判别状态。
