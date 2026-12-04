# PreferenceOptions

```ts
type PreferenceOptions =
  | readonly PreferenceOption[]
  | {
      source: PreferenceOptionSource;
    };
```

Defined in: [preferences/schema/types.ts:23](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/schema/types.ts#L23)

选项：静态列表，或指向运行时来源。
