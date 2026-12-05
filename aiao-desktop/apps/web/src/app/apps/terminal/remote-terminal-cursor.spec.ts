import { Terminal } from '@xterm/xterm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { installRemoteCursorReport } from './remote-terminal-cursor';

describe('远程终端光标位置应答', () => {
  let terminal: Terminal;
  let data: string[];
  const write = (text: string) => new Promise<void>(resolve => terminal.write(text, resolve));

  beforeEach(() => {
    terminal = new Terminal();
    data = [];
    terminal.onData(value => data.push(value));
    installRemoteCursorReport(terminal, value => data.push(value));
  });

  afterEach(() => terminal.dispose());

  it('重编码与 BusyBox Ctrl+方向键冲突的一行五列位置应答', async () => {
    await write('~ $ \x1b[6n');
    expect(data).toEqual(['\x1b[01;5R']);
  });

  it('保留其他坐标、DEC 私有查询和用户输入的原始字节', async () => {
    await write('~ $ \x1b[?6n\x1b[2;5H\x1b[6n\x1b[1;4H\x1b[6n\x1b[5n');
    terminal.input('\x1b[1;5R');
    expect(data).toEqual(['\x1b[?1;5R', '\x1b[2;5R', '\x1b[1;4R', '\x1b[0n', '\x1b[1;5R']);
  });

  it('禁用输入时不发位置应答', async () => {
    terminal.options.disableStdin = true;
    await write('~ $ \x1b[6n');
    expect(data).toEqual([]);
  });
});
