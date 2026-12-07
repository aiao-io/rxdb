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

Defined in: [native/native-snapshot-source.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/native/native-snapshot-source.ts#L43)

一次锁内任务的结果。

## Type Parameters

| Type Parameter                              |
| ------------------------------------------- |
| <a id="type-parameter-tvalue"></a> `TValue` |
