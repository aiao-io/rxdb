# injectAdminShell()

```ts
function injectAdminShell(): AdminShell<LucideIconInput>;
```

Defined in: [rx-admin-angular/src/context.ts:49](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin-angular/src/context.ts#L49)

读取最近的外壳，须在注入上下文中调用。

## Returns

[`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`LucideIconInput`&gt;

外壳。

## Throws

缺少 [provideAdminShell](/api/rx-admin-angular/functions/provideAdminShell.md) 时抛错。
