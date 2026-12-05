import { ModelType, prebuiltAppConfig } from '@mlc-ai/web-llm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCAL_CHAT_MODELS } from './local-chat-models';
import type { ChatWorkerRequest } from './local-chat-session';

const { mockEngine, configure } = vi.hoisted(() => ({
  mockEngine: {
    reload: vi.fn(),
    chat: { completions: { create: vi.fn() } },
    interruptGenerate: vi.fn()
  },
  configure: vi.fn()
}));

vi.mock('@mlc-ai/web-llm', async importOriginal => {
  const actual = await importOriginal<typeof import('@mlc-ai/web-llm')>();
  return {
    ...actual,
    MLCEngine: class {
      constructor(config: unknown) {
        configure(config);
        return mockEngine;
      }
    }
  };
});

const model = LOCAL_CHAT_MODELS[0].id;
const options = { temperature: 0.6, topP: 0.95, maxTokens: 768 };

async function worker(features: string[] | null) {
  const postMessage = vi.fn();
  const self: {
    postMessage: typeof postMessage;
    onmessage: ((event: MessageEvent<ChatWorkerRequest>) => void) | null;
  } = {
    postMessage,
    onmessage: null
  };
  vi.stubGlobal('self', self);
  vi.stubGlobal('navigator', {
    gpu: { requestAdapter: async () => (features ? { features: new Set(features) } : null) }
  });
  await import('./local-chat.worker');
  return {
    events: self.postMessage,
    request: (data: ChatWorkerRequest) => self.onmessage?.(new MessageEvent('message', { data }))
  };
}

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
});

describe('本地推理 Worker', () => {
  it('按首次下载量登记轻量模型与支持思考的 Qwen3', () => {
    const modelIds = new Set(
      prebuiltAppConfig.model_list
        .filter(record => record.model_type == null || record.model_type === ModelType.LLM)
        .map(record => record.model_id)
    );
    expect(LOCAL_CHAT_MODELS.every(model => modelIds.has(model.id))).toBe(true);
    expect(LOCAL_CHAT_MODELS.map(model => [model.id, model.downloadMB])).toEqual([
      ['LFM2.5-350M-q4f16_1-MLC', 210.4],
      ['SmolLM2-360M-Instruct-q4f16_1-MLC', 212.5],
      ['SmolLM2-135M-Instruct-q0f16-MLC', 277.5],
      ['Qwen3-0.6B-q4f16_1-MLC', 353.5]
    ]);
  });

  it.each([
    [null, 'webgpu'],
    [[], 'shader-f16']
  ])('缺少 GPU 能力时在下载前报告 %j', async (features, reason) => {
    const { request, events } = await worker(features);
    request({ type: 'load', model });
    await vi.waitFor(() => expect(events).toHaveBeenCalledWith({ type: 'error', reason, detail: '' }));
    expect(mockEngine.reload).not.toHaveBeenCalled();
  });

  it('启用模型缓存，传回进度、生成片段和就绪状态', async () => {
    const { request, events } = await worker(['shader-f16']);
    expect(configure).toHaveBeenCalledWith(
      expect.objectContaining({ appConfig: expect.objectContaining({ cacheBackend: 'cache' }) })
    );
    const [config] = configure.mock.calls[0];
    config.initProgressCallback({ progress: 0.42 });
    request({ type: 'load', model });
    await vi.waitFor(() => expect(events).toHaveBeenLastCalledWith({ type: 'ready' }));
    expect(mockEngine.reload).toHaveBeenCalledWith(model);
    expect(events).toHaveBeenCalledWith({ type: 'progress', progress: 0.42 });
    events.mockClear();

    mockEngine.chat.completions.create.mockResolvedValue([
      { choices: [{ delta: {} }] },
      { choices: [{ delta: { content: '流式' } }] },
      { choices: [{ delta: { content: '回答' } }] }
    ]);
    const messages = [{ role: 'user', content: '你好' }] as const;
    request({ type: 'generate', messages: [...messages], options });
    await vi.waitFor(() => expect(events).toHaveBeenLastCalledWith({ type: 'ready' }));
    expect(mockEngine.chat.completions.create).toHaveBeenCalledWith({
      messages,
      stream: true,
      temperature: 0.6,
      top_p: 0.95,
      max_tokens: 768
    });
    expect(events.mock.calls.map(([event]) => event)).toEqual([
      { type: 'delta', content: '流式' },
      { type: 'delta', content: '回答' },
      { type: 'ready' }
    ]);
  });

  it.each([true, false])('下发 WebLLM 的思考开关 %s', async thinking => {
    const { request, events } = await worker(['shader-f16']);
    mockEngine.chat.completions.create.mockResolvedValue([]);
    request({ type: 'generate', messages: [{ role: 'user', content: '计算' }], options: { ...options, thinking } });
    await vi.waitFor(() => expect(events).toHaveBeenLastCalledWith({ type: 'ready' }));
    expect(mockEngine.chat.completions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        extra_body: { enable_thinking: thinking }
      })
    );
  });

  it('停止后结束流，报告加载或生成异常', async () => {
    const { request, events } = await worker(['shader-f16']);
    mockEngine.reload.mockRejectedValue(new Error('连接中断'));
    request({ type: 'load', model });
    await vi.waitFor(() =>
      expect(events).toHaveBeenLastCalledWith({ type: 'error', reason: 'load', detail: 'Error: 连接中断' })
    );
    events.mockClear();

    mockEngine.chat.completions.create.mockResolvedValue([{ choices: [{ delta: { content: '迟到的片段' } }] }]);
    request({ type: 'generate', messages: [{ role: 'user', content: '停止' }], options });
    request({ type: 'stop' });
    await vi.waitFor(() => expect(events).toHaveBeenCalledExactlyOnceWith({ type: 'ready' }));
    expect(mockEngine.interruptGenerate).toHaveBeenCalledOnce();

    mockEngine.chat.completions.create.mockRejectedValue(new Error('上下文过长'));
    request({ type: 'generate', messages: [{ role: 'user', content: '提问' }], options });
    await vi.waitFor(() =>
      expect(events).toHaveBeenLastCalledWith({ type: 'error', reason: 'generate', detail: 'Error: 上下文过长' })
    );
  });
});
