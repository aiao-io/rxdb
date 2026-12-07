# FormFieldValidationError

Defined in: [rxio-model/src/entity-form/interfaces.ts:92](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-form/interfaces.ts#L92)

表单字段校验错误

## Properties

### field \{#field\}

```ts
field: string;
```

Defined in: [rxio-model/src/entity-form/interfaces.ts:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-form/interfaces.ts#L94)

出错字段名

---

### message \{#message\}

```ts
message: string;
```

Defined in: [rxio-model/src/entity-form/interfaces.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-form/interfaces.ts#L96)

错误提示信息

---

### reason? \{#reason\}

```ts
reason?: object;
```

Defined in: [rxio-model/src/entity-form/interfaces.ts:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-form/interfaces.ts#L98)

用于按当前语言重新生成文案的确定性校验来源。

#### kind

```ts
kind: 'validation' | 'parse';
```

区分字段约束校验与输入解析失败。

#### value

```ts
value: unknown;
```

产生该错误时的原始字段值。
