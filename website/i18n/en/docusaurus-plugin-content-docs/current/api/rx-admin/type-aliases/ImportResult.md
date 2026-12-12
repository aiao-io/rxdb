# ImportResult

```ts
type ImportResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      reason: 'invalid-json' | 'not-object';
    };
```

Defined in: [rx-admin/src/preferences/store.ts:64](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/store.ts#L64)

[PreferencesStore.importJson](/api/rx-admin/classes/PreferencesStore.md#importjson) 的结果。
