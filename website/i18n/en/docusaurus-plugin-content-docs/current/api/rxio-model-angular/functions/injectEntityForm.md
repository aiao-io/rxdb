# injectEntityForm()

```ts
function injectEntityForm(options): InjectEntityFormReturn;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L76)

注入响应式实体表单控制器，宿主销毁时自动释放订阅。

## Parameters

| Parameter | Type                                                                                                                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options` | [`AngularHeadlessOptions`](/api/rxio-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`EntityFormControllerOptions`](/api/rxio-model-angular/interfaces/EntityFormControllerOptions.md)&gt; |

## Returns

[`InjectEntityFormReturn`](/api/rxio-model-angular/interfaces/InjectEntityFormReturn.md)
