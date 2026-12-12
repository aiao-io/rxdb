# PreferenceOptions

```ts
type PreferenceOptions =
  | readonly PreferenceOption[]
  | {
      source: PreferenceOptionSource;
    };
```

Defined in: [rx-admin/src/preferences/schema/types.ts:23](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/schema/types.ts#L23)

选项：静态列表，或指向运行时来源。
