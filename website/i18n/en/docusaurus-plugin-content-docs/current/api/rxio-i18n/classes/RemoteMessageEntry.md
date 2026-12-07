# RemoteMessageEntry

Defined in: [entities.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L85)

远端目录缓存，和 MessageEntry 分表以隔离 QueryCache orphan 清理。

## Implements

- [`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md)

## Constructors

### Constructor

```ts
new RemoteMessageEntry(): RemoteMessageEntry;
```

#### Returns

`RemoteMessageEntry`

## Properties

### id \{#id\}

```ts
id: string;
```

Defined in: [entities.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L87)

locale、namespace、key 的确定性 JSON 编码。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`id`](/api/rxio-i18n/classes/MessageEntry.md#id)

---

### key \{#key\}

```ts
key: string;
```

Defined in: [entities.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L93)

文案键。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`key`](/api/rxio-i18n/classes/MessageEntry.md#key)

---

### locale \{#locale\}

```ts
locale: string;
```

Defined in: [entities.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L89)

规范化语言。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`locale`](/api/rxio-i18n/classes/MessageEntry.md#locale)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [entities.ts:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L91)

命名空间。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`namespace`](/api/rxio-i18n/classes/MessageEntry.md#namespace)

---

### source \{#source\}

```ts
source: MessageSource;
```

Defined in: [entities.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L97)

远端缓存的来源标记。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`source`](/api/rxio-i18n/classes/MessageEntry.md#source)

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [entities.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L99)

最近更新时间。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`updatedAt`](/api/rxio-i18n/classes/MessageEntry.md#updatedat)

---

### value \{#value\}

```ts
value: string;
```

Defined in: [entities.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L95)

ICU 源文案。

#### Implementation of

[`MessageEntry`](/api/rxio-i18n/classes/MessageEntry.md).[`value`](/api/rxio-i18n/classes/MessageEntry.md#value)
