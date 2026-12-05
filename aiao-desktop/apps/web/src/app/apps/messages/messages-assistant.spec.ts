import { describe, expect, it, vi } from 'vitest';

import type { ChatWorker, ChatWorkerEvent } from '../local-chat/local-chat-session';
import { MessagesAssistant } from './messages-assistant';

function setup() {
  const worker: ChatWorker = {
    onmessage: null,
    onmessageerror: null,
    onerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn()
  };
  const createWorker = vi.fn(() => worker);
  const assistant = new MessagesAssistant(createWorker);
  const emit = (data: ChatWorkerEvent) => worker.onmessage?.(new MessageEvent('message', { data }));
  return { assistant, worker, createWorker, emit };
}

const prompt = [{ from: 'me', text: 'What is your name?' }] as const;

describe('MessagesAssistant', () => {
  it('发送首条消息时才加载下载体积最小的预置，传入双方名字和最近的本地记录', async () => {
    const { assistant, worker, createWorker, emit } = setup();
    expect(createWorker).not.toHaveBeenCalled();
    const reply = assistant.reply([
      { from: 'me', text: 'older'.repeat(1200) },
      { from: 'them', text: 'old reply' },
      { from: 'me', text: 'Hello' },
      { from: 'them', text: 'Hi' },
      ...prompt
    ]);
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({ type: 'load', model: 'LFM2.5-350M-q4f16_1-MLC' });
    emit({ type: 'progress', progress: 0.42 });
    expect(assistant.state()).toEqual({ kind: 'loading', progress: 0.42 });
    emit({ type: 'ready' });
    expect(worker.postMessage).toHaveBeenLastCalledWith({
      type: 'generate',
      messages: [
        { role: 'system', content: expect.stringMatching(/Aiao.*Steve Jobs/) },
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi' },
        { role: 'user', content: 'What is your name?' }
      ],
      options: expect.objectContaining({ maxTokens: expect.any(Number) })
    });
    emit({ type: 'delta', content: 'I am ' });
    emit({ type: 'delta', content: 'Aiao.' });
    emit({ type: 'ready' });
    await expect(reply).resolves.toBe('I am Aiao.');
    const next = assistant.reply(prompt);
    expect(createWorker).toHaveBeenCalledTimes(1);
    expect(worker.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'generate' }));
    emit({ type: 'delta', content: 'Aiao.' });
    emit({ type: 'ready' });
    await expect(next).resolves.toBe('Aiao.');
  });

  it('模型不可用时报告原因并释放 Worker，下一次发送可以重新加载', async () => {
    const { assistant, worker, createWorker, emit } = setup();
    const reply = assistant.reply(prompt);
    emit({ type: 'error', reason: 'webgpu', detail: '' });
    await expect(reply).resolves.toBeUndefined();
    expect(assistant.state()).toEqual({ kind: 'error', reason: 'webgpu' });
    expect(worker.terminate).toHaveBeenCalledTimes(1);
    const retry = assistant.reply(prompt);
    expect(createWorker).toHaveBeenCalledTimes(2);
    assistant.dispose();
    await expect(retry).resolves.toBeUndefined();
    expect(assistant.state()).toEqual({ kind: 'idle' });
  });

  it('不接受并发生成，空回复按失败处理', async () => {
    const { assistant, emit } = setup();
    const reply = assistant.reply(prompt);
    await expect(assistant.reply(prompt)).resolves.toBeUndefined();
    emit({ type: 'ready' });
    emit({ type: 'delta', content: '  ' });
    emit({ type: 'ready' });
    await expect(reply).resolves.toBeUndefined();
    expect(assistant.state()).toEqual({ kind: 'error', reason: 'generate' });
  });

  it('取消下载会结束在途请求并清理 Worker，下次可以重新加载', async () => {
    const { assistant, worker, createWorker, emit } = setup();
    const first = assistant.reply(prompt);
    const lateMessage = worker.onmessage;
    emit({ type: 'progress', progress: 0.6 });
    assistant.cancelLoading();
    lateMessage?.(new MessageEvent('message', { data: { type: 'ready' } }));
    await expect(first).resolves.toBeUndefined();
    expect(assistant.state()).toEqual({ kind: 'idle' });
    expect(worker.terminate).toHaveBeenCalledExactlyOnceWith();
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith({ type: 'load', model: 'LFM2.5-350M-q4f16_1-MLC' });
    const second = assistant.reply(prompt);
    expect(createWorker).toHaveBeenCalledTimes(2);
    emit({ type: 'ready' });
    assistant.cancelLoading();
    expect(assistant.state()).toEqual({ kind: 'generating' });
    emit({ type: 'delta', content: 'Aiao' });
    emit({ type: 'ready' });
    await expect(second).resolves.toBe('Aiao');
  });
});
