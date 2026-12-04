# EntityFormSubmitResult

```ts
type EntityFormSubmitResult =
  | {
      changes: Record<string, unknown>;
      data: EntityFormData;
      valid: true;
    }
  | {
      result: FormValidationResult;
      valid: false;
    };
```

Defined in: [rx-model/dist/entity-form/headless.d.ts:63](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-form/headless.d.ts#L63)

表单提交结果。
