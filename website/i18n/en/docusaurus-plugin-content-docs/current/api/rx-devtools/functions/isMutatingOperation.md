# isMutatingOperation()

```ts
function isMutatingOperation(domain, operation): boolean;
```

Defined in: [rx-devtools/src/v2/authorization.ts:158](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/authorization.ts#L158)

判断一个操作是否会改变持久状态。

## Parameters

| Parameter   | Type                                      | Description     |
| ----------- | ----------------------------------------- | --------------- |
| `domain`    | `"database"` \| `"files"` \| `"settings"` | provider 领域。 |
| `operation` | `string`                                  | 操作名。        |

## Returns

`boolean`

该操作要求 `full` 档时为 `true`；未登记的操作为 `false`。
