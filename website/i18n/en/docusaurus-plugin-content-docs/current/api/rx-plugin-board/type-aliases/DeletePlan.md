# DeletePlan

```ts
type DeletePlan = 
  | TaskDeletePlan
  | ColumnDeletePlan
  | BoardDeletePlan;
```

Defined in: [rx-plugin-board/src/delete-service.ts:55](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/delete-service.ts#L55)

删除清单：任务 / 列 / 板三种，`kind` 区分。
