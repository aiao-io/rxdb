# DevToolsMutationPolicy

```ts
type DevToolsMutationPolicy = 'allow' | 'omit';
```

Defined in: [rx-devtools/src/v2/authorization.ts:102](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/authorization.ts#L102)

owner 是否为写操作单独开口。

## Remarks

省略即只读。`full` 档并不隐含「允许写」——档位说的是「这个连接被允许做多重的事」，
policy 说的是「owner 是否为这次运行打开了写入」，两个开关服务于不同的决策者。
