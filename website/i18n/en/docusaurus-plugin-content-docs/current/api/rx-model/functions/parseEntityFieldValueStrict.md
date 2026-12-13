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

Defined in: [rx-model/src/entity-value.utils.ts:155](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-value.utils.ts#L155)

严格解析表单输入；失败时返回结构化原因，调用方不得覆盖原始输入。

## Parameters

| Parameter | Type                                                 |
| --------- | ---------------------------------------------------- |
| `type`    | `string`                                             |
| `raw`     | `unknown`                                            |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md) |

## Returns

\| \{
`ok`: `true`;
`value`: `unknown`;
\}
\| \{
`message`: `string`;
`ok`: `false`;
\}
