import type { AiaoRx } from '@aiao/rx';

/** 生产构建保留统一生命周期接缝，不加载开发工具。 */
export function connectMediaDevTools(db: AiaoRx): () => void {
  void db;
  return () => undefined;
}
