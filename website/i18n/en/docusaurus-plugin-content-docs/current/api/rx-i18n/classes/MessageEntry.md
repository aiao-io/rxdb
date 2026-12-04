# MessageEntry

Defined in: [entities.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L50)

本地持久覆盖行，永不被远端目录清理。

## Constructors

### Constructor

```ts
new MessageEntry(): MessageEntry;
```

#### Returns

`MessageEntry`

## Properties

### id \{#id\}

```ts
id: string;
```

Defined in: [entities.ts:52](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L52)

locale、namespace、key 的确定性 JSON 编码。

---

### key \{#key\}

```ts
key: string;
```

Defined in: [entities.ts:58](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L58)

文案键。

---

### locale \{#locale\}

```ts
locale: string;
```

Defined in: [entities.ts:54](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L54)

规范化语言。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [entities.ts:56](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L56)

命名空间。

---

### source \{#source\}

```ts
source: MessageSource;
```

Defined in: [entities.ts:62](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L62)

本地覆盖的来源标记。

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [entities.ts:64](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L64)

最近更新时间。

---

### value \{#value\}

```ts
value: string;
```

Defined in: [entities.ts:60](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/entities.ts#L60)

ICU 源文案。
