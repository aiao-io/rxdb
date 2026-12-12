import { MLCEngine, prebuiltAppConfig } from '@mlc-ai/web-llm';
import { LOCAL_CHAT_MODELS } from './local-chat-models';
import type { ChatWorkerEvent, ChatWorkerRequest } from './local-chat-session';

const models = new Set<string>(LOCAL_CHAT_MODELS.map(model => model.id));
const send = (event: ChatWorkerEvent) => self.postMessage(event);
const engine = new MLCEngine({
  appConfig: {
    cacheBackend: 'cache',
    model_list: prebuiltAppConfig.model_list.filter(model => models.has(model.model_id))
  },
  initProgressCallback: report => send({ type: 'progress', progress: report.progress }),
  logLevel: 'SILENT'
});
let stopped = false;

async function load(model: Extract<ChatWorkerRequest, { type: 'load' }>['model']): Promise<void> {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) {
    send({ type: 'error', reason: 'webgpu', detail: '' });
    return;
  }
  if (!adapter.features.has('shader-f16')) {
    send({ type: 'error', reason: 'shader-f16', detail: '' });
    return;
  }
  await engine.reload(model);
  send({ type: 'ready' });
}

async function generate({ messages, options }: Extract<ChatWorkerRequest, { type: 'generate' }>): Promise<void> {
  stopped = false;
  const { temperature, topP, maxTokens, thinking } = options;
  const stream = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature,
    top_p: topP,
    max_tokens: maxTokens,
    ...(thinking === undefined ? {} : { extra_body: { enable_thinking: thinking } })
  });
  for await (const chunk of stream) {
    if (stopped) break;
    const content = chunk.choices[0]?.delta.content;
    if (content) send({ type: 'delta', content });
  }
  send({ type: 'ready' });
}

self.onmessage = (event: MessageEvent<ChatWorkerRequest>) => {
  // Worker 同源创建；带 origin 的消息必须来自本页，跨源投递直接丢弃。
  if (event.origin && event.origin !== location.origin) return;
  const request = event.data;
  if (request.type === 'stop') {
    stopped = true;
    void engine.interruptGenerate();
    return;
  }
  const task = request.type === 'load' ? load(request.model) : generate(request);
  void task.catch((error: unknown) => send({ type: 'error', reason: request.type, detail: String(error) }));
};
