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

Defined in: [preferences/store.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/store.ts#L64)

[PreferencesStore.importJson](/api/rxio-admin/classes/PreferencesStore.md#importjson) 的结果。
