# PreferenceConstraint

```ts
type PreferenceConstraint =
  | {
      kind: 'enum';
      nullable?: boolean;
      values: readonly string[];
    }
  | {
      kind: 'number';
      max?: number;
      min?: number;
      nullable?: boolean;
    }
  | {
      kind: 'pattern';
      normalize?: (value) => string | undefined;
      pattern: RegExp;
    };
```

Defined in: [preferences/merge.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/merge.ts#L7)

叶子取值约束，由偏好 schema 派生。
