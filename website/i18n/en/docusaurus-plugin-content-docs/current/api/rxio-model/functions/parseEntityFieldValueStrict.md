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

Defined in: [rxio-model/src/entity-value.utils.ts:155](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-value.utils.ts#L155)

严格解析表单输入；失败时返回结构化原因，调用方不得覆盖原始输入。

## Parameters

| Parameter | Type                                                   |
| --------- | ------------------------------------------------------ |
| `type`    | `string`                                               |
| `raw`     | `unknown`                                              |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md) |

## Returns

\| \{
`ok`: `true`;
`value`: `unknown`;
\}
\| \{
`message`: `string`;
`ok`: `false`;
\}
