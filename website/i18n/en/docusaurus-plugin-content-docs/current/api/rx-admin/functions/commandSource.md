# commandSource()

```ts
function commandSource(commands): PaletteSource;
```

Defined in: [packages/rx-admin/src/shell/builtins.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/builtins.ts#L88)

命令来源。

## Parameters

| Parameter  | Type                                                                        | Description                                      |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| `commands` | () => readonly [`ShellCommand`](/api/rx-admin/interfaces/ShellCommand.md)[] | 命令读取函数，每次打开面板时重新读取以跟随语言。 |

## Returns

[`PaletteSource`](/api/rx-admin/interfaces/PaletteSource.md)

同步来源。
