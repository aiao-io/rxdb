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

Defined in: [packages/rx-model/src/entity-form/headless.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/headless.ts#L77)

表单提交结果。
