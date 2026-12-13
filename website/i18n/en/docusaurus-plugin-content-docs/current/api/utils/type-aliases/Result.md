---
sidebar_label: 'Result⟨T, ErrorDataType⟩'
---

# Result`<T, ErrorDataType>`

```ts
type Result<T, ErrorDataType> = XOR<SuccessResult<T>, ErrorResult<ErrorDataType>>;
```

Defined in: [utils/src/type-definition/result-types.ts:14](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/type-definition/result-types.ts#L14)

成功数据与错误数据互斥的结果类型。

## Type Parameters

| Type Parameter                                            | Default type |
| --------------------------------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T`                         | `unknown`    |
| <a id="type-parameter-errordatatype"></a> `ErrorDataType` | `unknown`    |
