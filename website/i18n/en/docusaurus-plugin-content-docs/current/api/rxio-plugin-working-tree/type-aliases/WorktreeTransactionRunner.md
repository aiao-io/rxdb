# WorktreeTransactionRunner

```ts
type WorktreeTransactionRunner = <T>(run, signal?) => Promise<T>;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:145](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L145)

工作树门面的受管事务：读能力位、过门禁，再把执行器与本纪元的适配器交给命令体。

## Type Parameters

| Type Parameter                          |
| --------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` |

## Parameters

| Parameter | Type                                            | Description                                |
| --------- | ----------------------------------------------- | ------------------------------------------ |
| `run`     | (`executor`, `adapter`) => `Promise`&lt;`T`&gt; | 命令体                                     |
| `signal?` | `AbortSignal`                                   | 取消等待适配器；已进入事务的命令仍需执行完 |

## Returns

`Promise`&lt;`T`&gt;

命令体的返回值
