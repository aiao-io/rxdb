# ConditionAst

```ts
type ConditionAst =
  | (ConditionAtomBase & object)
  | (ConditionAtomBase & object)
  | {
      kind: 'and' | 'or';
      operands: ConditionAst[];
    }
  | {
      kind: 'not';
      operand: ConditionAst;
    };
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-condition.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-condition.ts#L109)

选择条件 AST。

## Remarks

原子谓词按运算符判别：`eq` / `ne` 取单值，`in` 取值列表（与最小语法的
`特征 = 值` / `特征 != 值` / `特征 in (值, 值, …)` 一一对应）；
同层 `AND` / `OR` 在解析时拍平成 n 元节点。
