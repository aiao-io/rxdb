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

Defined in: [packages/rx-admin/src/preferences/store.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/store.ts#L66)

[PreferencesStore.importJson](/api/rx-admin/classes/PreferencesStore.md#importjson) 的结果。
