import type { Terminal } from '@xterm/xterm';

export function installRemoteCursorReport(terminal: Terminal, send: (data: string) => void): void {
  terminal.parser.registerCsiHandler({ final: 'n' }, params => {
    if (params[0] !== 6 || terminal.options.disableStdin) return false;
    const { cursorX, cursorY } = terminal.buffer.active;
    if (cursorY !== 0 || cursorX !== 4) return false;
    // BusyBox 把 ESC[1;5R 当成未完成的 Ctrl+方向键，可能连下一个按键一起吞掉。
    send('\x1b[01;5R');
    return true;
  });
}
