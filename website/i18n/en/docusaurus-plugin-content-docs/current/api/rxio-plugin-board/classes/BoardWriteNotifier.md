# BoardWriteNotifier

Defined in: [rxio-plugin-board/src/write-notifier.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/write-notifier.ts#L20)

写入事件通知器：三端绑定与测试订阅同一份事件流。

## Constructors

### Constructor

```ts
new BoardWriteNotifier(): BoardWriteNotifier;
```

#### Returns

`BoardWriteNotifier`

## Properties

### events$ \{#events\}

```ts
readonly events$: Observable<BoardWriteEvent>;
```

Defined in: [rxio-plugin-board/src/write-notifier.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/write-notifier.ts#L23)

## Methods

### complete() \{#complete\}

```ts
complete(): void;
```

Defined in: [rxio-plugin-board/src/write-notifier.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/write-notifier.ts#L29)

#### Returns

`void`

---

### next() \{#next\}

```ts
next(event): void;
```

Defined in: [rxio-plugin-board/src/write-notifier.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/write-notifier.ts#L25)

#### Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `event`   | [`BoardWriteEvent`](/api/rxio-plugin-board/type-aliases/BoardWriteEvent.md) |

#### Returns

`void`
