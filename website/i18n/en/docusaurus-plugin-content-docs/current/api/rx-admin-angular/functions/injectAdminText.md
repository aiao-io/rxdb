# injectAdminText()

```ts
function injectAdminText(): (key, params?) => string;
```

Defined in: [packages/rx-admin-angular/src/context.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/context.ts#L73)

翻译函数。在模板、`computed` 或 `effect` 里调用时会建立对 `shell.text` 的信号依赖，
因此语言或目录变化后，OnPush + zoneless 的组件也会重新渲染。须在注入上下文中调用。

## Returns

翻译外壳文案的函数。

```ts
(key, params?): string;
```

翻译外壳文案。

### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

### Returns

`string`
