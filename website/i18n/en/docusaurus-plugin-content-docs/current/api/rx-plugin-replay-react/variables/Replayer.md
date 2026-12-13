# Replayer

```ts
const Replayer: ForwardRefExoticComponent<ReplayerProps & RefAttributes<ReplayerRef>>;
```

Defined in: [packages/rx-plugin-replay-react/src/replayer.tsx:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay-react/src/replayer.tsx#L50)

会话回放组件：在一个 `div` 里挂核心的 `mountReplayer`，输入变化走 `update()`，卸载时 `destroy()`。

## Remarks

与 Angular `ao-replayer`、Vue `Replayer` 同一组输入 / 输出 / 命令（contracts/replayer-component.md §3），由 parity 用例保证。
`rrweb` 在核心视图里按需 `import()`，挂载这个组件之前不进包。

## Example

```tsx
const replayer = useRef<ReplayerRef>(null);
<Replayer
  ref={replayer}
  replay={rx.replay}
  sessionId={sessionId}
  onCommitRestore={event => console.log(event.result)}
/>;
```
