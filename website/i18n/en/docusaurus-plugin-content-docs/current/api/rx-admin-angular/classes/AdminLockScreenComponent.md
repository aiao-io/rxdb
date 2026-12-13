# AdminLockScreenComponent

Defined in: [packages/rx-admin-angular/src/lock/lock-screen.component.ts:119](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L119)

锁屏：ui-sdk 模态对话框遮住界面（页面其余部分惰化、焦点陷在对话框里），不可关闭：Esc 与点击背景都无效，只有解锁才收起；
未设置密码时先要求设置，忘记密码可重置（数据不受影响）。未锁定时不渲染内容。

## Constructors

### Constructor

```ts
new AdminLockScreenComponent(): AdminLockScreenComponent;
```

#### Returns

`AdminLockScreenComponent`

## Properties

### locked \{#locked\}

```ts
protected readonly locked: Signal<boolean>;
```

Defined in: [packages/rx-admin-angular/src/lock/lock-screen.component.ts:121](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L121)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [packages/rx-admin-angular/src/lock/lock-screen.component.ts:120](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L120)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`
