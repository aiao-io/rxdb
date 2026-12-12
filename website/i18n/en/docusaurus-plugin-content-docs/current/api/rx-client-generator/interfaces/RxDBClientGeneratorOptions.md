# RxDBClientGeneratorOptions

Defined in: [rx-client-generator/src/core/RxDBClientGenerator.ts:45](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-client-generator/src/core/RxDBClientGenerator.ts#L45)

RxDB 客户端生成器的代码形态与查询类型配置。

## Properties

### relationQueryDeep? \{#relationquerydeep\}

```ts
relationQueryDeep?: number;
```

Defined in: [rx-client-generator/src/core/RxDBClientGenerator.ts:53](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-client-generator/src/core/RxDBClientGenerator.ts#L53)

关系查询深度
最小为 1

#### Default

```ts
3;
```

#### Examples

```ts
1 允许查询自己的基本属性 + 自己的关系的基本属性
```

```ts
2 允许查询自己的基本属性 + 自己的关系的基本属性 + 自己关系的关系的基本属性
```

---

### splitFiles? \{#splitfiles\}

```ts
splitFiles?: boolean;
```

Defined in: [rx-client-generator/src/core/RxDBClientGenerator.ts:58](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-client-generator/src/core/RxDBClientGenerator.ts#L58)

是否按 entity 名字拆分到独立文件，index 文件集合导出所有 entity

#### Default

```ts
false;
```
