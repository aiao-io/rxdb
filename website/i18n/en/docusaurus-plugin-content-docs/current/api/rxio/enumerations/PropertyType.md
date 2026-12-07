# PropertyType

Defined in: [rxio/src/entity/property-types.interface.ts:114](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L114)

实体属性类型枚举
定义实体属性支持的数据类型

## Enumeration Members

### bigint \{#bigint\}

```ts
bigint: 'bigint';
```

Defined in: [rxio/src/entity/property-types.interface.ts:147](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L147)

有符号 64 位整数

#### Remarks

运行时只接受 `bigint`；详见 [BigIntProperty](/api/rxio/interfaces/BigIntProperty.md)。

---

### binary \{#binary\}

```ts
binary: 'binary';
```

Defined in: [rxio/src/entity/property-types.interface.ts:165](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L165)

字节序列（`Uint8Array`）

#### Remarks

运行时值类型为 `Uint8Array`；详见 [BinaryProperty](/api/rxio/interfaces/BinaryProperty.md)。

---

### boolean \{#boolean\}

```ts
boolean: 'boolean';
```

Defined in: [rxio/src/entity/property-types.interface.ts:152](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L152)

布尔值

---

### date \{#date\}

```ts
date: 'date';
```

Defined in: [rxio/src/entity/property-types.interface.ts:157](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L157)

日期时间

---

### enum \{#enum\}

```ts
enum: "enum";
```

Defined in: [rxio/src/entity/property-types.interface.ts:129](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L129)

枚举

---

### integer \{#integer\}

```ts
integer: 'integer';
```

Defined in: [rxio/src/entity/property-types.interface.ts:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L139)

整数

---

### json \{#json\}

```ts
json: 'json';
```

Defined in: [rxio/src/entity/property-types.interface.ts:187](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L187)

JSON 对象

---

### keyValue \{#keyvalue\}

```ts
keyValue: 'keyValue';
```

Defined in: [rxio/src/entity/property-types.interface.ts:182](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L182)

键值对对象

---

### number \{#number\}

```ts
number: 'number';
```

Defined in: [rxio/src/entity/property-types.interface.ts:134](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L134)

数字

---

### numberArray \{#numberarray\}

```ts
numberArray: 'numberArray';
```

Defined in: [rxio/src/entity/property-types.interface.ts:176](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L176)

数字数组

---

### string \{#string\}

```ts
string: 'string';
```

Defined in: [rxio/src/entity/property-types.interface.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L124)

字符串

---

### stringArray \{#stringarray\}

```ts
stringArray: 'stringArray';
```

Defined in: [rxio/src/entity/property-types.interface.ts:171](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L171)

字符串数组

---

### uuid \{#uuid\}

```ts
uuid: 'uuid';
```

Defined in: [rxio/src/entity/property-types.interface.ts:119](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L119)

uuid
