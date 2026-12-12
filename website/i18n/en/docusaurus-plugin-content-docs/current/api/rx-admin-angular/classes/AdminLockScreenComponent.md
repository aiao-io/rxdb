# AdminLockScreenComponent

Defined in: [rx-admin-angular/src/lock/lock-screen.component.ts:121](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L121)

锁屏：模态 `<dialog>` 遮住界面，Esc 不能关闭；未设置密码时先要求设置，忘记密码可重置（数据不受影响）。
未锁定时 `<dialog>` 保持关闭。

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

Defined in: [rx-admin-angular/src/lock/lock-screen.component.ts:123](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L123)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [rx-admin-angular/src/lock/lock-screen.component.ts:122](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/lock/lock-screen.component.ts#L122)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`
