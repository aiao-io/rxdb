# useAdminText()

```ts
function useAdminText(): (key, params?) => string;
```

Defined in: [rx-admin-vue/src/context.ts:38](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-vue/src/context.ts#L38)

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
