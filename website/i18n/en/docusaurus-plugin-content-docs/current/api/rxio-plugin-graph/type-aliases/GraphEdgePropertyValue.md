# GraphEdgePropertyValue

```ts
type GraphEdgePropertyValue = string | number | boolean | Date;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/graph-repository.interface.ts#L15)

边属性值类型

## Remarks

Date 存储时序列化为 ISO 字符串，查询返回值为 ISO 字符串；
过滤时可直接传 Date 对象（内部按 ISO 字符串匹配）
