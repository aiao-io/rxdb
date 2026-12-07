# Replayer

```ts
const Replayer: ForwardRefExoticComponent<ReplayerProps & RefAttributes<ReplayerRef>>;
```

Defined in: [rxio-plugin-replay-react/src/replayer.tsx:50](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay-react/src/replayer.tsx#L50)

会话回放组件：在一个 `div` 里挂核心的 `mountReplayer`，输入变化走 `update()`，卸载时 `destroy()`。

## Remarks

与 Angular `ao-replayer`、Vue `Replayer` 同一组输入 / 输出 / 命令（contracts/replayer-component.md §3），由 parity 用例保证。
`rrweb` 在核心视图里按需 `import()`，挂载这个组件之前不进包。

## Example

```tsx
const replayer = useRef<ReplayerRef>(null);
<Replayer
  ref={replayer}
  replay={rxdb.replay}
  sessionId={sessionId}
  onCommitRestore={event => console.log(event.result)}
/>;
```
