# PreferenceOptions

```ts
type PreferenceOptions =
  | readonly PreferenceOption[]
  | {
      source: PreferenceOptionSource;
    };
```

Defined in: [packages/rx-admin/src/preferences/schema/types.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/schema/types.ts#L23)

选项：静态列表，或指向运行时来源。
