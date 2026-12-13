# validateImportRecords()

```ts
function validateImportRecords(records, existing): ImportValidationResult;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:506](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L506)

校验一批导入记录（重复 / 依赖缺失 / 环三类预检），返回**全部**失败行的诊断。

- 重复：自然键相同的多条记录（无论载荷同否）**全部**记 `duplicate_key`，不进写入序列（AC#10/#11）；
- 依赖缺失：父记录既不在本批也不在库（AC#13，US-521 口径只看「本批 ∪ 库」）；
- 环：对整批 + 库内并集图按确定性写入序列逐边模拟（AC#2/#12）——生效的发生项按自然键
  升序入图，入图即成环的那条记环诊断（路径 + 与之冲突记录的 `source_ref`）；自环直接拒绝；
  `flow_direction` 非 consume 的边不入图（US-513）。

确定性口径（US-521 技术笔记「诊断的确定性」）：重复组与依赖失败者不进写入序列，其边不参与
判环（存储层同样写不进去）；父记录在本批但因重复 / 自身依赖失败而不入序列时，本函数不重复
诊断，由事务门面 SAVEPOINT 循环按存储层拒绝报出。诊断全部收集后按自然键（再按消息文本）排序
输出，与输入行序无关。

## Parameters

| Parameter  | Type                                                                        | Description                                                                                       |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `records`  | [`ImportRecord`](/api/rx-plugin-bom/interfaces/ImportRecord.md)[]           | 已解析的导入记录（[parseImportPayload](/api/rx-plugin-bom/functions/parseImportPayload.md) 产出） |
| `existing` | [`ExistingBomKeySets`](/api/rx-plugin-bom/interfaces/ExistingBomKeySets.md) | 库内已有自然键集                                                                                  |

## Returns

[`ImportValidationResult`](/api/rx-plugin-bom/interfaces/ImportValidationResult.md)

校验结果（`ok` = 无诊断，可整批提交）
