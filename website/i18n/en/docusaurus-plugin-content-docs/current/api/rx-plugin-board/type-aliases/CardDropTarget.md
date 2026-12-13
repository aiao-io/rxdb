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

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L13)

卡片落点：两邻之间（首部 `prevId=null`、尾部 `nextId=null`）或空列追加。
