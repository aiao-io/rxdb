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

Defined in: [preferences/store.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/store.ts#L64)

[PreferencesStore.importJson](/api/rxio-admin/classes/PreferencesStore.md#importjson) 的结果。
