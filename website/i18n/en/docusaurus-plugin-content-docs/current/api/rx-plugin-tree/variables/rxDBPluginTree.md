# rxDBPluginTree

```ts
const rxDBPluginTree: Plugin<RxDBPluginTreeOptions>;
```

Defined in: [rx-plugin-tree/src/plugin.ts:111](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-tree/src/plugin.ts#L111)

[RxDBPluginTree](/api/rx-plugin-tree/classes/RxDBPluginTree.md) 的工厂，交给 `RxDB.use()`。

## Remarks

注册树实体（继承 `TreeAdjacencyListEntityBase` 或 `@TreeEntity` 标注）的应用**必须**
装它：没装时 `repository: 'TreeRepository'` 在注册期找不到仓储，实体初始化直接抛错
（契约见 `__tests__/contracts/missing-plugin-error.spec.ts`），不会静默降级成普通仓储。

## Param

**db**

宿主 `RxDB` 实例，由 `use()` 注入

## Returns

插件实例

## Example

```typescript
const rxdb = new RxDB({ entities: [Category] }).use(rxDBPluginTree);
```
