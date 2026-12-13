# BoardErrorCode

```ts
type BoardErrorCode =
  | 'restore_in_progress'
  | 'empty_title'
  | 'board_not_found'
  | 'column_not_found'
  | 'task_not_found'
  | 'label_not_found'
  | 'label_cross_board'
  | 'cross_board'
  | 'invalid_due_date'
  | 'invalid_color'
  | 'duplicate_label'
  | 'confirm_stale'
  | 'task_stale'
  | 'labels_changed'
  | 'unsupported_primary'
  | 'seed_target_not_empty';
```

Defined in: [packages/rx-plugin-board/src/errors.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/errors.ts#L9)

领域错误码。
