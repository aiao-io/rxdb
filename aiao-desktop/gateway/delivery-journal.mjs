import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const file = cwd => join(cwd, '.aiao-delivery.sqlite');

/** 增量先合并进内存批次，按时窗整体提交：逐帧 autocommit 会让思考洪流在网关主线程上串行 fsync。 */
const DELIVERY_FLUSH_MS = 200;

/** SDK 写入最终转录前，保存已经发给桌面的部分回复。 */
export function beginDelivery(cwd, turn, prompt) {
  const db = new DatabaseSync(file(cwd));
  try {
    db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS turns(id TEXT PRIMARY KEY, session TEXT, prompt TEXT, started INTEGER, outcome TEXT, detail TEXT);
      CREATE TABLE IF NOT EXISTS deltas(turn TEXT REFERENCES turns(id) ON DELETE CASCADE, text TEXT, thinking_block INTEGER);
      CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY, session TEXT, terminal TEXT);
      CREATE INDEX IF NOT EXISTS receipts_by_session ON receipts(session);
      CREATE TABLE IF NOT EXISTS tools(turn TEXT REFERENCES turns(id) ON DELETE CASCADE, id TEXT, name TEXT, input TEXT, status TEXT, summary TEXT, PRIMARY KEY(turn, id));
      CREATE INDEX IF NOT EXISTS deltas_by_turn ON deltas(turn)`);
    if (!db.prepare("SELECT 1 FROM pragma_table_info('turns') WHERE name = 'outcome'").get()) {
      db.exec('ALTER TABLE turns ADD COLUMN outcome TEXT');
    }
    if (!db.prepare("SELECT 1 FROM pragma_table_info('turns') WHERE name = 'detail'").get()) {
      db.exec('ALTER TABLE turns ADD COLUMN detail TEXT');
    }
    if (!db.prepare("SELECT 1 FROM pragma_table_info('deltas') WHERE name = 'thinking_block'").get()) {
      db.exec('ALTER TABLE deltas ADD COLUMN thinking_block INTEGER');
    }
    db.prepare('INSERT INTO turns(id, session, prompt, started) VALUES (?, ?, ?, ?)').run(
      turn.id,
      turn.sessionId,
      prompt,
      Date.now()
    );
    const append = db.prepare('INSERT INTO deltas(turn, text, thinking_block) VALUES (?, ?, ?)');
    const pending = [];
    let runtime;
    let block = -1;
    let timer;
    const flush = () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      if (!pending.length) return;
      db.exec('BEGIN');
      try {
        for (const [turnId, text, thinking] of pending) append.run(turnId, text, thinking);
        db.exec('COMMIT');
        pending.length = 0;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    };
    const queue = (text, thinking) => {
      pending.push([turn.id, text, thinking]);
      if (!timer) {
        timer = setTimeout(flush, DELIVERY_FLUSH_MS);
        timer.unref?.();
      }
    };
    return {
      environment(value) {
        runtime = value;
        db.prepare('UPDATE turns SET detail = ? WHERE id = ?').run(JSON.stringify({ environment: runtime }), turn.id);
      },
      append: text => queue(text, null),
      appendThinking(text, start) {
        if (start) block++;
        queue(text, block);
      },
      flush,
      tool(event) {
        flush();
        if (event.kind === 'tool_use') {
          db.prepare('INSERT INTO tools(turn, id, name, input, status) VALUES (?, ?, ?, ?, ?)').run(
            turn.id,
            event.id,
            event.name,
            event.input,
            'toolInterrupted'
          );
        } else {
          db.prepare('UPDATE tools SET status = ?, summary = ? WHERE turn = ? AND id = ?').run(
            event.failed ? 'toolFailed' : 'toolDone',
            event.summary,
            turn.id,
            event.id
          );
        }
      },
      finish(outcome, terminal = {}) {
        flush();
        const detail = JSON.stringify({
          environment: runtime,
          reason: terminal.reason,
          usage: terminal.usage,
          detail: terminal.detail
        });
        db.prepare('UPDATE turns SET outcome = ?, detail = ? WHERE id = ?').run(outcome, detail, turn.id);
      },
      complete(terminal) {
        flush();
        db.exec('BEGIN');
        try {
          if (terminal) {
            const tools = readTools(db, turn.id);
            const metadata = {
              outcome: terminal.kind,
              usage: terminal.usage,
              environment: runtime,
              context: terminal.context,
              ...(tools.length && { tools })
            };
            db.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run(turn.id, turn.sessionId, JSON.stringify(metadata));
          }
          db.prepare('DELETE FROM turns WHERE id = ?').run(turn.id);
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      },
      close: () => {
        try {
          flush();
        } finally {
          db.close();
        }
      }
    };
  } catch (error) {
    db.close();
    throw error;
  }
}

function deliveredContent(deltas) {
  const text = [];
  const blocks = new Map();
  for (const row of deltas) {
    if (row.thinking_block == null) {
      text.push(row.text);
      continue;
    }
    if (!blocks.has(row.thinking_block)) blocks.set(row.thinking_block, []);
    blocks.get(row.thinking_block).push(row.text);
  }
  const thinking = Array.from(blocks.values(), parts => parts.join(''));
  return { text: text.join(''), ...(thinking.length > 0 && { thinking }) };
}

function readTools(db, turnId) {
  return db
    .prepare('SELECT id, name, input, status, summary FROM tools WHERE turn = ? ORDER BY rowid')
    .all(turnId)
    .map(({ summary, ...call }) => ({ ...call, ...(summary != null && { summary }) }));
}

export function completedReceipts(cwd, session) {
  if (!existsSync(file(cwd))) return new Map();
  const db = new DatabaseSync(file(cwd), { readOnly: true });
  try {
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'receipts'").get()) return new Map();
    const rows = db.prepare('SELECT id, terminal FROM receipts WHERE session = ?').all(session);
    return new Map(rows.map(row => [row.id, JSON.parse(row.terminal)]));
  } finally {
    db.close();
  }
}

export function interruptedTurns(cwd, session, activeId) {
  if (!existsSync(file(cwd))) return [];
  const db = new DatabaseSync(file(cwd), { readOnly: true });
  try {
    const args = [activeId ?? '', session ?? null, session ?? null];
    const turns = db
      .prepare('SELECT * FROM turns WHERE id <> ? AND (? IS NULL OR session = ?) ORDER BY started, rowid')
      .all(...args);
    if (!session) return turns;
    const deltas = db.prepare('SELECT * FROM deltas WHERE turn = ? ORDER BY rowid');
    const hasTools = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'tools'").get();
    return turns.map(turn => {
      const calls = hasTools && readTools(db, turn.id);
      return {
        ...turn,
        ...(turn.detail && JSON.parse(turn.detail)),
        ...deliveredContent(deltas.all(turn.id)),
        ...(calls?.length && { tools: calls })
      };
    });
  } finally {
    db.close();
  }
}
