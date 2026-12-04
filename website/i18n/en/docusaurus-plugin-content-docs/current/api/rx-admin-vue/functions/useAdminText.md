# useAdminText()

```ts
function useAdminText(): (key, params?) => string;
```

Defined in: [context.ts:38](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/context.ts#L38)

翻译函数，语言或目录变化时模板重新渲染：每次调用都会读取文案修订号，渲染副作用因此依赖它。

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
