# injectAdminShell()

```ts
function injectAdminShell(): AdminShell<LucideIconInput>;
```

Defined in: [rx-admin-angular/src/context.ts:49](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/context.ts#L49)

读取最近的外壳，须在注入上下文中调用。

## Returns

[`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`LucideIconInput`&gt;

外壳。

## Throws

缺少 [provideAdminShell](/api/rx-admin-angular/functions/provideAdminShell.md) 时抛错。
