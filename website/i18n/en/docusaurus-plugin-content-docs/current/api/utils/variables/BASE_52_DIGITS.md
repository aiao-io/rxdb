# BASE_52_DIGITS

```ts
const BASE_52_DIGITS: string;
```

Defined in: [packages/utils/src/indexing/fractional-indexing.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/indexing/fractional-indexing.ts#L35)

base-52 字母表：A-Z + a-z

这是省略 `digits` 时默认的头（head）字母表：前半段 A-Z 标记负长度，
后半段 a-z 标记正长度，因此默认键保持经典的 `a0` / `Zz` 形态。
当 `digits` 为奇数长度（无法自带偶数长度的头字母表）时，需显式传入本常量。
