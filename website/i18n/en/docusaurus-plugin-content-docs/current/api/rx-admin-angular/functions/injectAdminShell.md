# injectAdminShell()

```ts
function injectAdminShell(): AdminShell<LucideIconInput>;
```

Defined in: [packages/rx-admin-angular/src/context.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/context.ts#L49)

读取最近的外壳，须在注入上下文中调用。

## Returns

[`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`LucideIconInput`&gt;

外壳。

## Throws

缺少 [provideAdminShell](/api/rx-admin-angular/functions/provideAdminShell.md) 时抛错。
