---
sidebar_label: 'DevToolsSnapshotLockResult⟨TValue⟩'
---

# DevToolsSnapshotLockResult`<TValue>`

```ts
type DevToolsSnapshotLockResult<TValue> =
  | {
      outcome: 'held';
      value: TValue;
    }
  | {
      outcome: 'lost';
    }
  | {
      outcome: 'aborted';
    };
```

Defined in: [packages/rx-devtools/src/native/native-snapshot-source.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-snapshot-source.ts#L43)

一次锁内任务的结果。

## Type Parameters

| Type Parameter                              |
| ------------------------------------------- |
| <a id="type-parameter-tvalue"></a> `TValue` |
