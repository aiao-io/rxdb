# assertOo1Static()

```ts
function assertOo1Static(value): asserts value is Oo1Static;
```

Defined in: [rxio-adapter-sqlite-core/src/oo1-types.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/oo1-types.ts#L103)

断言第三方 sqlite-wasm 初始化结果满足共享 oo1 客户端的最小运行时契约。

## Parameters

| Parameter | Type      | Description                        |
| --------- | --------- | ---------------------------------- |
| `value`   | `unknown` | sqlite-wasm 初始化函数返回的未知值 |

## Returns

`asserts value is Oo1Static`

## Throws

返回值缺少数据库构造器、更新钩子或版本信息时抛出 `TypeError`
