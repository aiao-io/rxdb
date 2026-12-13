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

Defined in: [rx-devtools/src/native/native-snapshot-source.ts:43](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/native/native-snapshot-source.ts#L43)

一次锁内任务的结果。

## Type Parameters

| Type Parameter                              |
| ------------------------------------------- |
| <a id="type-parameter-tvalue"></a> `TValue` |
