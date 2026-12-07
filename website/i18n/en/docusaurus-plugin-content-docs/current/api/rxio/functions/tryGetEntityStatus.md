# tryGetEntityStatus()

```ts
function tryGetEntityStatus<T>(target): EntityStatus<T> | undefined;
```

Defined in: [rxio/src/rxio-utils.ts:131](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-utils.ts#L131)

探测实体状态：查不到返回 `undefined`，不抛错。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type      | Description                      |
| --------- | --------- | -------------------------------- |
| `target`  | `unknown` | 任意对象；不要求它是已挂载的实体 |

## Returns

[`EntityStatus`](/api/rxio/interfaces/EntityStatus.md)&lt;`T`&gt; \| `undefined`

实体状态对象，没有则 `undefined`

## Remarks

同 [tryGetEntityMetadata](/api/rxio/functions/tryGetEntityMetadata.md)：[getEntityStatus](/api/rxio/functions/getEntityStatus.md) 改成 fail-fast 之后，
那些**本来就写了 `if (!status)` 分支**的调用点要显式改用这个入口 ——
它们的守卫此前对类型系统是不可见的（声明说非空），
换过来之后守卫才真正被类型检查覆盖。
