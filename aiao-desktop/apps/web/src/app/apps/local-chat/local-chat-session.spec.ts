import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LOCAL_CHAT_MODEL, LOCAL_CHAT_MODELS, THINKING_LOCAL_CHAT_MODEL } from './local-chat-models';
import { LocalChatSession, readLocalChatReply, type ChatWorker, type ChatWorkerEvent } from './local-chat-session';

const [lightest, second] = LOCAL_CHAT_MODELS;

class TestWorker implements ChatWorker {
  onmessage: ChatWorker['onmessage'] = null;
  onmessageerror: ChatWorker['onmessageerror'] = null;
  onerror: ChatWorker['onerror'] = null;
  postMessage = vi.fn<ChatWorker['postMessage']>();
  terminate = vi.fn();

  emit(data: ChatWorkerEvent): void {
    this.onmessage?.(new MessageEvent('message', { data }));
  }
}

function setup() {
  const workers: TestWorker[] = [];
  const createWorker = vi.fn(() => {
    const worker = new TestWorker();
    workers.push(worker);
    return worker;
  });
  return { session: new LocalChatSession(createWorker), createWorker, workers };
}

describe('本地聊天会话', () => {
  it('发送第一条有效消息才加载 SmolLM2 135M，加载完成后自动回复', () => {
    const { session, createWorker, workers } = setup();
    expect(session.model()).toBe('SmolLM2-135M-Instruct-q0f16-MLC');
    expect(session.send('  ')).toBe(false);
    expect(session.send('字'.repeat(1601))).toBe(false);
    expect(createWorker).not.toHaveBeenCalled();

    expect(session.send('  你好  ', { temperature: 0.25, topP: 0.8, maxTokens: 128, thinking: true })).toBe(true);
    expect(createWorker).toHaveBeenCalledOnce();
    expect(workers[0].postMessage).toHaveBeenCalledExactlyOnceWith({ type: 'load', model: DEFAULT_LOCAL_CHAT_MODEL });
    expect(session.turns()[0].prompt).toBe('你好');
    expect(session.send('重复发送')).toBe(false);
    workers[0].emit({ type: 'progress', progress: 0.65 });
    expect(session.state()).toEqual({ kind: 'loading', progress: 0.65 });
    workers[0].emit({ type: 'ready' });
    expect(workers[0].postMessage).toHaveBeenLastCalledWith({
      type: 'generate',
      messages: [{ role: 'user', content: '你好' }],
      options: { temperature: 0.25, topP: 0.8, maxTokens: 128 }
    });
    expect(session.state()).toEqual({ kind: 'generating' });
  });

  it('首发下载失败后重试同一条消息', () => {
    const { session, workers } = setup();
    session.send('原消息');
    workers[0].emit({ type: 'error', reason: 'load', detail: 'network' });
    expect(session.state()).toEqual({ kind: 'error', reason: 'load', detail: 'network' });
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(session.canRetry()).toBe(true);
    session.retry();
    session.retry();
    expect(workers).toHaveLength(2);
    workers[1].emit({ type: 'ready' });
    expect(workers[1].postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'generate',
        messages: [{ role: 'user', content: '原消息' }]
      })
    );
    expect(session.turns()).toHaveLength(1);
  });

  it('流式追加回答，下一轮携带对话，新对话从空白开始', () => {
    const { session, workers } = setup();
    session.send('你好');
    const [worker] = workers;
    worker.emit({ type: 'ready' });
    worker.emit({ type: 'delta', content: '你' });
    worker.emit({ type: 'delta', content: '好！' });
    expect(session.turns()).toEqual([{ prompt: '你好', reply: '你好！', model: DEFAULT_LOCAL_CHAT_MODEL }]);
    worker.emit({ type: 'ready' });
    expect(session.send('我的上一条是什么？')).toBe(true);
    expect(worker.postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'generate',
        messages: [
          { role: 'user', content: '你好' },
          { role: 'assistant', content: '你好！' },
          { role: 'user', content: '我的上一条是什么？' }
        ]
      })
    );
    worker.emit({ type: 'ready' });
    session.newChat();
    expect(session.turns()).toEqual([]);
  });

  it('停止时保留已有回答并忽略迟到的片段，未回答的问题不进入下一轮上下文', () => {
    const { session, workers } = setup();
    session.send('第一问');
    const [worker] = workers;
    worker.emit({ type: 'ready' });
    worker.emit({ type: 'delta', content: '开头' });
    session.stop();
    session.stop();
    session.newChat();
    expect(worker.postMessage).toHaveBeenLastCalledWith({ type: 'stop' });
    expect(session.state()).toEqual({ kind: 'stopping' });
    worker.emit({ type: 'delta', content: '迟到的片段' });
    worker.emit({ type: 'ready' });
    expect(session.turns()[0].reply).toBe('开头');

    session.send('第二问');
    session.stop();
    worker.emit({ type: 'ready' });
    session.send('第三问');
    expect(worker.postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'generate',
        messages: [
          { role: 'user', content: '第一问' },
          { role: 'assistant', content: '开头' },
          { role: 'user', content: '第三问' }
        ]
      })
    );
  });

  it('切换或取消时回收旧 Worker，退回尚未生成的消息并保留已有对话', () => {
    const { session, workers } = setup();
    session.send('一个问题');
    workers[0].emit({ type: 'ready' });
    workers[0].emit({ type: 'delta', content: '回答' });
    const late = workers[0].onmessage;
    expect(session.select(second.id)).toBeUndefined();
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(session.turns()[0].reply).toBe('回答');
    late?.(new MessageEvent('message', { data: { type: 'ready' } }));
    expect(session.state()).toEqual({ kind: 'idle' });

    session.send('第二个问题');
    expect(workers[1].postMessage).toHaveBeenCalledWith({ type: 'load', model: second.id });
    expect(session.select(lightest.id)).toBe('第二个问题');
    expect(workers[1].terminate).toHaveBeenCalledOnce();
    session.send('重试问题');
    expect(workers[2].postMessage).toHaveBeenCalledWith({ type: 'load', model: lightest.id });
    expect(session.cancelLoading()).toBe('重试问题');
    expect(workers[2].terminate).toHaveBeenCalledOnce();
    expect(session.turns()).toHaveLength(1);
    expect(session.state()).toEqual({ kind: 'idle' });
  });

  it('报告 Worker 和生成错误，下一条消息会重新加载', () => {
    const { session, workers } = setup();
    session.send('第一次');
    workers[0].onmessageerror?.(new MessageEvent('messageerror'));
    expect(session.state()).toEqual({ kind: 'error', reason: 'worker', detail: '' });
    session.retry();
    workers[1].emit({ type: 'ready' });
    workers[1].emit({ type: 'error', reason: 'generate', detail: 'context length' });
    expect(session.state()).toEqual({ kind: 'error', reason: 'generate', detail: 'context length' });
    expect(session.canRetry()).toBe(false);
    expect(session.send('短提示')).toBe(true);
    expect(workers[2].postMessage).toHaveBeenLastCalledWith({ type: 'load', model: DEFAULT_LOCAL_CHAT_MODEL });
  });

  it('限制最近对话的上下文开销', () => {
    const { session, workers } = setup();
    session.send('字'.repeat(1600));
    const [worker] = workers;
    worker.emit({ type: 'ready' });
    worker.emit({ type: 'delta', content: '旧回答' });
    worker.emit({ type: 'ready' });
    session.send('字'.repeat(1600));
    expect(worker.postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'generate',
        messages: [{ role: 'user', content: '字'.repeat(1600) }]
      })
    );
  });

  it('在多段对话间切换时保留各自的历史，并复用已加载模型', () => {
    const { session, workers } = setup();
    const first = session.activeChatId();
    session.send('第一段');
    const [worker] = workers;
    worker.emit({ type: 'ready' });
    worker.emit({ type: 'delta', content: '第一段回答' });
    worker.emit({ type: 'ready' });

    session.newChat();
    const other = session.activeChatId();
    expect(other).not.toBe(first);
    expect(session.turns()).toEqual([]);
    session.send('第二段');
    expect(worker.postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'generate',
        messages: [{ role: 'user', content: '第二段' }]
      })
    );
    worker.emit({ type: 'ready' });
    session.openChat(first);
    expect(session.turns()[0].reply).toBe('第一段回答');
    expect(session.conversations()).toHaveLength(2);
    expect(workers).toHaveLength(1);
    session.newChat();
    session.openChat(other);
    expect(session.turns()[0].prompt).toBe('第二段');
  });

  it('传递 Qwen3 的思考开关，下一轮上下文只保留正式回复', () => {
    const { session, workers } = setup();
    const options = { temperature: 0.6, topP: 0.95, maxTokens: 1024, thinking: true };
    session.select(THINKING_LOCAL_CHAT_MODEL);
    session.send('算一算', options);
    const [worker] = workers;
    worker.emit({ type: 'ready' });
    expect(worker.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ options }));
    worker.emit({ type: 'delta', content: '<think>计算中' });
    expect(readLocalChatReply(THINKING_LOCAL_CHAT_MODEL, session.turns()[0].reply)).toEqual({
      thought: '计算中',
      answer: ''
    });
    worker.emit({ type: 'delta', content: '</think> 4' });
    worker.emit({ type: 'ready' });
    session.send('再算一次', { ...options, thinking: false });
    expect(worker.postMessage).toHaveBeenLastCalledWith({
      type: 'generate',
      messages: [
        { role: 'user', content: '算一算' },
        { role: 'assistant', content: '4' },
        { role: 'user', content: '再算一次' }
      ],
      options: { ...options, thinking: false }
    });
  });
});
