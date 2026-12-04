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

Defined in: [preferences/merge.ts:7](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L7)

叶子取值约束，由偏好 schema 派生。
