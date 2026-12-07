# PreferenceOptions

```ts
type PreferenceOptions =
  | readonly PreferenceOption[]
  | {
      source: PreferenceOptionSource;
    };
```

Defined in: [preferences/schema/types.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/types.ts#L23)

选项：静态列表，或指向运行时来源。
