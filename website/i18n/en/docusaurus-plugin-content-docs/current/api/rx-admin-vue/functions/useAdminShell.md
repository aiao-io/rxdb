# useAdminShell()

```ts
function useAdminShell(): AdminShell<Component>;
```

Defined in: [packages/rx-admin-vue/src/context.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-vue/src/context.ts#L12)

读取最近的外壳。

## Returns

[`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`Component`&gt;

外壳。

## Throws

缺少 `AdminShellProvider` 时抛错。
