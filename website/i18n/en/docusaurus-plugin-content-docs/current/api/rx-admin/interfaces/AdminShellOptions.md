---
sidebar_label: 'AdminShellOptions⟨TIcon⟩'
---

# AdminShellOptions`<TIcon>`

Defined in: [rx-admin/src/shell/types.ts:27](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L27)

创建外壳的选项。

## Type Parameters

| Type Parameter                            | Default type |
| ----------------------------------------- | ------------ |
| <a id="type-parameter-ticon"></a> `TIcon` | `unknown`    |

## Properties

### brand? \{#brand\}

```ts
readonly brand?: object;
```

Defined in: [rx-admin/src/shell/types.ts:37](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L37)

品牌：用于侧栏 / 顶栏的应用名、动态标题与水印默认文案。

#### documentTitleKey?

```ts
readonly documentTitleKey?: string;
```

应用运行时默认命名空间中的文档标题翻译键。

#### title

```ts
readonly title: string;
```

#### titleKey?

```ts
readonly titleKey?: string;
```

应用运行时默认命名空间中的品牌翻译键。

---

### defaults? \{#defaults\}

```ts
readonly defaults?: DeepPartial<AdminPreferences>;
```

Defined in: [rx-admin/src/shell/types.ts:49](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L49)

应用级默认偏好，覆盖包内默认值。

---

### extensions? \{#extensions\}

```ts
readonly extensions?: readonly PreferenceExtension[];
```

Defined in: [rx-admin/src/shell/types.ts:51](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L51)

业务扩展偏好，显示在「拓展」页签。

---

### homeUrl? \{#homeurl\}

```ts
readonly homeUrl?: string;
```

Defined in: [rx-admin/src/shell/types.ts:35](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L35)

首页地址：关闭最后一个页签后回到这里，缺省 `/`。

---

### host? \{#host\}

```ts
readonly host?: ShellHost;
```

Defined in: [rx-admin/src/shell/types.ts:63](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L63)

宿主对象，缺省取全局。

---

### i18n? \{#i18n\}

```ts
readonly i18n?: I18n;
```

Defined in: [rx-admin/src/shell/types.ts:45](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L45)

应用自己的国际化运行时；需要把 `adminMessages` 加入它的 `catalogs`。缺省使用跟随宿主语言的静态运行时。

---

### initialUrl? \{#initialurl\}

```ts
readonly initialUrl?: string;
```

Defined in: [rx-admin/src/shell/types.ts:33](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L33)

初始地址，缺省取 `window.location.pathname`。

---

### lockHasher? \{#lockhasher\}

```ts
readonly lockHasher?: PasswordHasher;
```

Defined in: [rx-admin/src/shell/types.ts:61](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L61)

锁屏密码哈希，缺省 PBKDF2-SHA256（Web Crypto）。

---

### menu? \{#menu\}

```ts
readonly menu?: readonly MenuNode<TIcon>[];
```

Defined in: [rx-admin/src/shell/types.ts:31](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L31)

初始导航菜单，之后用 [AdminShell.setMenu](/api/rx-admin/interfaces/AdminShell.md#setmenu) 更新。

---

### migrateLegacy? \{#migratelegacy\}

```ts
readonly migrateLegacy?: (storage) =>
  | DeepPartial<AdminPreferences>
  | null;
```

Defined in: [rx-admin/src/shell/types.ts:53](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L53)

首次使用时从旧版本存储键迁移偏好。

#### Parameters

| Parameter | Type                                                     |
| --------- | -------------------------------------------------------- |
| `storage` | [`StorageLike`](/api/rx-admin/interfaces/StorageLike.md) |

#### Returns

\| [`DeepPartial`](/api/rx-admin/type-aliases/DeepPartial.md)&lt;[`AdminPreferences`](/api/rx-admin/interfaces/AdminPreferences.md)&gt;
\| `null`

---

### mobileBreakpoint? \{#mobilebreakpoint\}

```ts
readonly mobileBreakpoint?: number;
```

Defined in: [rx-admin/src/shell/types.ts:59](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L59)

移动端断点（px），缺省 768。

---

### navigate \{#navigate\}

```ts
readonly navigate: (url) => void;
```

Defined in: [rx-admin/src/shell/types.ts:29](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L29)

路由跳转，外壳本身与路由库无关。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `url`     | `string` |

#### Returns

`void`

---

### storage? \{#storage\}

```ts
readonly storage?: object;
```

Defined in: [rx-admin/src/shell/types.ts:55](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L55)

持久化介质，缺省取 `localStorage` / `sessionStorage`。

#### local?

```ts
readonly local?: StorageLike;
```

#### session?

```ts
readonly session?: StorageLike;
```

---

### storagePrefix? \{#storageprefix\}

```ts
readonly storagePrefix?: string;
```

Defined in: [rx-admin/src/shell/types.ts:57](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L57)

存储键前缀，同源多应用时用于隔离，缺省 `aiao.admin`。

---

### themes? \{#themes\}

```ts
readonly themes?: readonly ThemeOption[];
```

Defined in: [rx-admin/src/shell/types.ts:47](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L47)

可选主题，必须与样式里启用的 daisyUI 主题一致，缺省 `light` / `dark`。
