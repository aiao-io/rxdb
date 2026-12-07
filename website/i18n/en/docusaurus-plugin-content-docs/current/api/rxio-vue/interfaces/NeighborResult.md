---
sidebar_label: 'NeighborResult⟨T, EdgeInfoType⟩'
---

# NeighborResult`<T, EdgeInfoType>`

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L100)

图邻居查询结果（基础）

## Type Parameters

| Type Parameter                                                                                   | Default type                                                |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | -                                                           |
| <a id="type-parameter-edgeinfotype"></a> `EdgeInfoType`                                          | [`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md) |

## Properties

### edge \{#edge\}

```ts
edge: EdgeInfoType;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L108)

连接边信息

---

### level \{#level\}

```ts
level: number;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:115](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L115)

跳数（从起始节点的距离）

- 1: 直接邻居（1跳）
- 2: 2跳邻居
- 3: 3跳邻居

---

### node \{#node\}

```ts
node: InstanceType<T>;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L104)

邻居节点
