# FormFieldValidationError

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/interfaces.d.ts#L82)

表单字段校验错误

## Properties

### field \{#field\}

```ts
field: string;
```

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:84](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/interfaces.d.ts#L84)

出错字段名

---

### message \{#message\}

```ts
message: string;
```

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:86](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/interfaces.d.ts#L86)

错误提示信息

---

### reason? \{#reason\}

```ts
reason?: object;
```

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/interfaces.d.ts#L88)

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
