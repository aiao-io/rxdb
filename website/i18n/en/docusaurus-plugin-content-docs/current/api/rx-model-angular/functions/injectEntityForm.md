# injectEntityForm()

```ts
function injectEntityForm(options): InjectEntityFormReturn;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:76](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L76)

注入响应式实体表单控制器，宿主销毁时自动释放订阅。

## Parameters

| Parameter | Type                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options` | [`AngularHeadlessOptions`](/api/rx-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`EntityFormControllerOptions`](/api/rx-model-angular/interfaces/EntityFormControllerOptions.md)&gt; |

## Returns

[`InjectEntityFormReturn`](/api/rx-model-angular/interfaces/InjectEntityFormReturn.md)
