# CardDropTarget

```ts
type CardDropTarget =
  | {
      columnId: UUID;
      kind: 'between';
      nextId: UUID | null;
      prevId: UUID | null;
    }
  | {
      columnId: UUID;
      kind: 'end';
    };
```

Defined in: [rxio-plugin-board/dist/drop-resolution.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/drop-resolution.d.ts#L11)

卡片落点：两邻之间（首部 `prevId=null`、尾部 `nextId=null`）或空列追加。
