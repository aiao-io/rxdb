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

Defined in: [rx-admin/src/preferences/store.ts:64](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/preferences/store.ts#L64)

[PreferencesStore.importJson](/api/rx-admin/classes/PreferencesStore.md#importjson) 的结果。
