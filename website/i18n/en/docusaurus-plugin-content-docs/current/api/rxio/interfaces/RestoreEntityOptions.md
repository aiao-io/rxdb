# RestoreEntityOptions

Defined in: [rxio/src/rxio-adapter.ts:406](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L406)

恢复被删除实体的参数

## Remarks

只对**删除**成立：`changeId` 必须指向 `rxdb_change` 里一条 DELETE 变更，
恢复靠重放它的 `inversePatch` 把行重新插回去，因此日志被裁剪过、
或 id 指向的是 CREATE / UPDATE 时都恢复不了。要回到某次修改之前的形态请走 undo/redo。

恢复本身会再产生一条新的变更记录（可被推送到远端），而不是把那条 DELETE 抹掉——
变更日志是只追加的。

## Properties

### changeId \{#changeid\}

```ts
changeId: string;
```

Defined in: [rxio/src/rxio-adapter.ts:408](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L408)

DELETE 类型的 `rxdb_change` 记录 id；实现按 `Number()` 解析，所以只能是十进制整数字符串
