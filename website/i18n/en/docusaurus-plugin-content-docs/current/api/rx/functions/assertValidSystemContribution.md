# assertValidSystemContribution()

```ts
function assertValidSystemContribution(contribution, pluginName): void;
```

Defined in: [packages/rx/src/rx-plugin-system.ts:439](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-plugin-system.ts#L439)

校验贡献的形状

## Parameters

| Parameter      | Type                                                                         | Description            |
| -------------- | ---------------------------------------------------------------------------- | ---------------------- |
| `contribution` | [`AiaoRxSystemContribution`](/api/rx/interfaces/AiaoRxSystemContribution.md) | 待注册的贡献           |
| `pluginName`   | `string`                                                                     | 报错里用来归因的插件名 |

## Returns

`void`

## Throws

Error 能力名为空或含 `:`，或版本不是正整数，或包说明符为空

## Remarks

这三条都不是类型能挡住的：`Uncapitalize<string>` 允许空串也允许含 `:`，`number` 允许 `1.5`
和 `NaN`。而它们全都只在**水位行被读回来**的时候才暴露——那通常是在另一台机器、另一个进程里，
离出错的那行代码已经很远了。在注册这一刻破，报错才指得回该改的地方。
