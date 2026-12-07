# getSystemEntityNames()

```ts
function getSystemEntityNames(): ReadonlySet<string>;
```

Defined in: [rxio/src/system/system-entities.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system-entities.ts#L110)

全部系统表的实体名（`@Entity` 上的 `name`，不带 namespace）

## Returns

`ReadonlySet`&lt;`string`&gt;

当前登记簿算出的名字集合；**每次调用重新求值**

## Remarks

必须现算，不能提成模块级常量。提成常量的代价不是编译错误：插件登记的表会安静地漏成业务实体，
于是库自己的簿记写入开始被当成用户编辑落进工作树，而没有任何测试会因此变红。
