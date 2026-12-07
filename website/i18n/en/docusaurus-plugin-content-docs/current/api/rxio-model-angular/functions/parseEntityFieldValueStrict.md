# parseEntityFieldValueStrict()

```ts
function parseEntityFieldValueStrict(
  type,
  raw,
  i18n?
):
  | {
      ok: true;
      value: unknown;
    }
  | {
      message: string;
      ok: false;
    };
```

Defined in: [rxio-model/dist/entity-value.utils.d.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-value.utils.d.ts#L24)

严格解析表单输入；失败时返回结构化原因，调用方不得覆盖原始输入。

## Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `type`    | `string`                                                       |
| `raw`     | `unknown`                                                      |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md) |

## Returns

\| \{
`ok`: `true`;
`value`: `unknown`;
\}
\| \{
`message`: `string`;
`ok`: `false`;
\}
