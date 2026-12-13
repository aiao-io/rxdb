# createAdminShell()

```ts
function createAdminShell<TIcon>(options): AdminShell<TIcon>;
```

Defined in: [rx-admin/src/shell/create.ts:50](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/shell/create.ts#L50)

创建后台外壳运行时。

## Type Parameters

| Type Parameter                            | Default type |
| ----------------------------------------- | ------------ |
| <a id="type-parameter-ticon"></a> `TIcon` | `unknown`    |

## Parameters

| Parameter | Type                                                                                | Description |
| --------- | ----------------------------------------------------------------------------------- | ----------- |
| `options` | [`AdminShellOptions`](/api/rx-admin/interfaces/AdminShellOptions.md)&lt;`TIcon`&gt; | 外壳选项。  |

## Returns

[`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`TIcon`&gt;

外壳运行时。

## Remarks

外壳与路由库、UI 框架无关：应用在路由变化后调用 `syncRoute`，在 `navigate` 回调里调用路由器。
创建后调用 `attach()` 绑定浏览器（建议在首次渲染之前，避免主题闪烁）。
