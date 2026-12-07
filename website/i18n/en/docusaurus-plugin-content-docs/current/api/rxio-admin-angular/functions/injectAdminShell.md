# injectAdminShell()

```ts
function injectAdminShell(): AdminShell<LucideIconInput>;
```

Defined in: [rxio-admin-angular/src/context.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-admin-angular/src/context.ts#L49)

读取最近的外壳，须在注入上下文中调用。

## Returns

[`AdminShell`](/api/rxio-admin/interfaces/AdminShell.md)&lt;`LucideIconInput`&gt;

外壳。

## Throws

缺少 [provideAdminShell](/api/rxio-admin-angular/functions/provideAdminShell.md) 时抛错。
