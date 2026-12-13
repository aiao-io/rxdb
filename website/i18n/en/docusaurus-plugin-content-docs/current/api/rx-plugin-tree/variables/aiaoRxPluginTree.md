# aiaoRxPluginTree

```ts
const aiaoRxPluginTree: Plugin<AiaoRxPluginTreeOptions>;
```

Defined in: [packages/rx-plugin-tree/src/plugin.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-tree/src/plugin.ts#L111)

[AiaoRxPluginTree](/api/rx-plugin-tree/classes/AiaoRxPluginTree.md) 的工厂，交给 `AiaoRx.use()`。

## Remarks

注册树实体（继承 `TreeAdjacencyListEntityBase` 或 `@TreeEntity` 标注）的应用**必须**
装它：没装时 `repository: 'TreeRepository'` 在注册期找不到仓储，实体初始化直接抛错
（契约见 `__tests__/contracts/missing-plugin-error.spec.ts`），不会静默降级成普通仓储。

## Param

**db**

宿主 `AiaoRx` 实例，由 `use()` 注入

## Returns

插件实例

## Example

```typescript
const rx = new AiaoRx({ entities: [Category] }).use(aiaoRxPluginTree);
```
