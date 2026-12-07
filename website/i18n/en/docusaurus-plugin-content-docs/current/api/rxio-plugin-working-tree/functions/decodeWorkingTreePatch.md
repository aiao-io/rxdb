# decodeWorkingTreePatch()

```ts
function decodeWorkingTreePatch(context, target, patch): Record<string, unknown> | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts:145](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts#L145)

[encodeWorkingTreePatch](/api/rxio-plugin-working-tree/functions/encodeWorkingTreePatch.md) 的逆运算。

## Parameters

| Parameter | Type                                                                                                       | Description                                    |
| --------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `context` | [`WorkingTreePatchCodecContext`](/api/rxio-plugin-working-tree/interfaces/WorkingTreePatchCodecContext.md) | 元数据解析上下文                               |
| `target`  | [`WorkingTreePatchTarget`](/api/rxio-plugin-working-tree/interfaces/WorkingTreePatchTarget.md)             | 行上的 `namespace` / `entity` 两列             |
| `patch`   | `unknown`                                                                                                  | 列里存的值；`null` / `undefined` 归一成 `null` |

## Returns

`Record`&lt;`string`, `unknown`&gt; \| `null`

还原后的浅拷贝；目标实体未注册时**原样返回**

## Throws

TypeError 列里存的不是普通对象（数组 / 标量 / 字符串）

## Remarks

入参收成 `unknown`：这一列的值来自数据库，可能被任何路径写坏，
按 `Record` 声明只是把校验推给调用方，而调用方通常也不校验。
