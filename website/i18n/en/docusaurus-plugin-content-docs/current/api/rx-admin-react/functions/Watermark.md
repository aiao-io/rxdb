# Watermark()

```ts
function Watermark(): 
  | ReactElement<unknown, string | JSXElementConstructor<any>>
  | null;
```

Defined in: [rx-admin-react/src/watermark.tsx:8](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin-react/src/watermark.tsx#L8)

水印：平铺的旋转文字覆盖层，不拦截任何交互。

## Returns

  \| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
  \| `null`

水印元素；偏好关闭或文案为空时为空。
