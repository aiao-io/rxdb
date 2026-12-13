# Replayer

```ts
const Replayer: DefineComponent<
  ExtractPropTypes<{
    initialTime: {
      default: undefined;
      type: NumberConstructor;
    };
    replay: {
      required: true;
      type: PropType<ReplayManager>;
    };
    sessionId: {
      required: true;
      type: StringConstructor;
    };
  }>,
  () => VNode<
    RendererNode,
    RendererElement,
    {
      [key: string]: any;
    }
  >,
  {},
  {},
  {},
  ComponentOptionsMixin,
  ComponentOptionsMixin,
  {
    'commit-restore': (event) => boolean;
    'time-change': (timeMs) => boolean;
  },
  string,
  PublicProps,
  ToResolvedProps<
    ExtractPropTypes<{
      initialTime: {
        default: undefined;
        type: NumberConstructor;
      };
      replay: {
        required: true;
        type: PropType<ReplayManager>;
      };
      sessionId: {
        required: true;
        type: StringConstructor;
      };
    }>,
    {
      'commit-restore': (event) => boolean;
      'time-change': (timeMs) => boolean;
    }
  >,
  {
    initialTime: number;
  },
  {},
  {},
  {},
  string,
  ComponentProvideOptions,
  true,
  {},
  any
>;
```

Defined in: [packages/rx-plugin-replay-vue/src/replayer.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay-vue/src/replayer.ts#L36)

会话回放组件：在根 `div` 上挂核心的 `mountReplayer`，props 变化走 `update()`，卸载前 `destroy()`。

## Remarks

与 Angular `ao-replayer`、React `Replayer` 同一组输入 / 输出 / 命令（contracts/replayer-component.md §3），由 parity 用例保证。
事件：`time-change`（回放时刻，ms）、`commit-restore`（[ReplayerCommitRestoreEvent](/api/rx-plugin-replay-vue/interfaces/ReplayerCommitRestoreEvent.md)）。
`rrweb` 在核心视图里按需 `import()`，挂载这个组件之前不进包。

## Example

```vue
<Replayer :replay="rx.replay" :session-id="sessionId" @commit-restore="event => log(event.result)" ref="replayer" />
```
