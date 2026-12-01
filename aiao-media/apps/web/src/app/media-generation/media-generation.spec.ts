import type {
  AsrGenerationJobSummary,
  AudioGenerationJobSummary,
  AudioInputReference,
  AudioResultManifest,
  MediaCapabilityCatalog,
  TranscriptResult,
  VideoGenerationJobSummary,
  VideoResultManifest
} from '@aiao-media/api-contracts';
import { validateGenerationJobSummary } from '@aiao-media/api-contracts';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { File as NodeFile } from 'node:buffer';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LocalMediaStore } from '../../local-data';
import type { ProductClient } from '../product-client';
import type { ProductAuthorization } from '../supabase-auth';
import { MediaGeneration } from './media-generation';

const providerInstanceId = '10000000-0000-4000-8000-000000000001';
const taskId = '10000000-0000-4000-8000-000000000010';
const access: ProductAuthorization = {
  config: { url: 'https://account.example', anonKey: 'sb_publishable_fixture' },
  userId: '10000000-0000-4000-8000-000000000099',
  session: {
    access_token: 'fixture-session',
    refresh_token: 'fixture-refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: '10000000-0000-4000-8000-000000000099',
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-11-20T00:00:00.000Z'
    }
  }
};
const timestamps = {
  createdAt: '2026-11-20T00:00:00.000Z',
  updatedAt: '2026-11-20T00:00:00.000Z'
};

const asrCatalog = {
  revision: 1,
  capabilities: [
    {
      providerInstanceId,
      providerRevision: 1,
      kind: 'audio',
      operation: 'speech-to-text',
      label: 'Fixture ASR',
      modelId: 'fixture-asr',
      credits: 1,
      input: { mediaTypes: ['audio/wav'], maxBytes: 16 * 1024 * 1024, maxDurationMs: 600_000 },
      parameters: { languages: ['zh-CN'] },
      output: { mediaTypes: ['application/json'] }
    }
  ]
} satisfies MediaCapabilityCatalog;

function storeStub() {
  const preferences = new Map<string, { payload: string; revision: number }>();
  const savePreferences = vi.fn(async (changes: readonly { key: string; payload: string; revision: number | null }[]) =>
    changes.map(change => {
      const revision = (preferences.get(change.key)?.revision ?? 0) + 1;
      preferences.set(change.key, { payload: change.payload, revision });
      return revision;
    })
  );
  return {
    store: {
      preference: vi.fn(async (key: string) => preferences.get(key) ?? null),
      savePreferences,
      saveTranscript: vi.fn(async () => undefined),
      saveMediaResult: vi.fn(async () => undefined),
      markMediaSubmissionHandled: vi.fn(async () => undefined)
    } as unknown as LocalMediaStore,
    savePreferences
  };
}

function mediaTask(operation: 'text-to-speech' | 'speech-to-text' | 'text-to-video') {
  const request =
    operation === 'text-to-speech' ?
      {
        kind: 'audio' as const,
        operation,
        providerInstanceId,
        providerRevision: 1,
        modelId: 'fixture-tts',
        language: 'zh-CN',
        voiceId: 'alloy',
        speed: 1,
        text: '测试文本'
      }
    : operation === 'speech-to-text' ?
      {
        kind: 'audio' as const,
        operation,
        providerInstanceId,
        providerRevision: 1,
        modelId: 'fixture-asr',
        language: null,
        input: {
          id: '10000000-0000-4000-8000-000000000011',
          mediaType: 'audio/wav' as const,
          bytes: 76,
          durationMs: 1_000,
          sha256: 'a'.repeat(64),
          expiresAt: '2026-11-20T01:00:00.000Z'
        }
      }
    : {
        kind: 'video' as const,
        operation,
        providerInstanceId,
        providerRevision: 1,
        modelId: 'fixture-video',
        prompt: '测试视频',
        parameters: { ratio: '16:9' as const, durationSeconds: 5, resolution: '768P' as const }
      };
  const result =
    operation === 'text-to-speech' ?
      ({
        kind: 'audio',
        mediaType: 'audio/wav',
        format: 'wav',
        durationMs: 1,
        sampleRate: 32_000,
        channels: 1,
        bytes: 108,
        sha256: 'b'.repeat(64)
      } satisfies AudioResultManifest)
    : operation === 'speech-to-text' ?
      ({
        kind: 'transcript',
        text: '测试转写',
        language: 'zh-CN',
        detectedLanguage: false,
        characters: 4,
        sha256: 'c'.repeat(64)
      } satisfies TranscriptResult)
    : ({
        kind: 'video',
        mediaType: 'video/mp4',
        format: 'mp4',
        codec: 'h264',
        width: 320,
        height: 180,
        durationMs: 1_000,
        bytes: 128,
        sha256: 'd'.repeat(64)
      } satisfies VideoResultManifest);
  return {
    task: {
      id: taskId,
      request,
      status: 'completed' as const,
      ...timestamps,
      delivery: { status: 'available' as const, expiresAt: null, acknowledgedAt: null },
      failure: null,
      providerRequestId: 'provider-request-01',
      result
    } as AudioGenerationJobSummary | AsrGenerationJobSummary | VideoGenerationJobSummary,
    result,
    blob: new Blob([operation === 'speech-to-text' ? JSON.stringify(result) : 'fixture'], {
      type:
        operation === 'speech-to-text' ? 'application/json'
        : operation === 'text-to-video' ? 'video/mp4'
        : 'audio/wav'
    })
  };
}

describe('多模态媒体独立页面配置', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it.each([
    ['text-to-speech', 'TTS 配音'],
    ['speech-to-text', 'ASR 转写'],
    ['text-to-music', '生成音乐'],
    ['text-to-video', '生成视频']
  ] as const)('%s 页面锁定对应能力并隐藏跨能力切换', async (operation, label) => {
    vi.spyOn(MediaGeneration.prototype, 'loadCapabilities').mockResolvedValue();
    const fixture = TestBed.createComponent(MediaGeneration);
    fixture.componentRef.setInput('client', { authorization: vi.fn(async () => access) } as unknown as ProductClient);
    fixture.componentRef.setInput('initialOperation', operation);
    fixture.componentRef.setInput('showOperationTabs', false);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.operation()).toBe(operation);
    expect(fixture.componentInstance.operationLabel()).toBe(label);
    expect(fixture.nativeElement.querySelector('.media-modes')).toBeNull();
  });

  it('区分 ASR 目录读取失败和未配置，两种状态均禁止上传', async () => {
    const fetcher = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(Response.json({ revision: 1, capabilities: [] }));
    const fixture = TestBed.createComponent(MediaGeneration);
    fixture.componentRef.setInput('client', {} as ProductClient);
    fixture.componentRef.setInput('initialOperation', 'speech-to-text');
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(fixture.componentInstance.capabilityBusy()).toBe(false));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('目录读取失败');
    expect(fixture.nativeElement.querySelector('input[type=file]').disabled).toBe(true);
    const retry = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find(
      button => button.textContent.trim() === '重新读取'
    );
    expect(retry).toBeDefined();
    retry?.click();
    await vi.waitFor(() => expect(fixture.componentInstance.capabilityBusy()).toBe(false));
    fixture.detectChanges();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('请联系管理员');
    expect(fixture.nativeElement.textContent).not.toContain('目录读取失败');
    expect(fixture.nativeElement.querySelector('input[type=file]').disabled).toBe(true);
  });

  it('非法 WAV 提示重新导出，合法 WAV 按内容验证并保留上传前选择的语言', async () => {
    vi.spyOn(MediaGeneration.prototype, 'loadCapabilities').mockResolvedValue();
    const fixture = TestBed.createComponent(MediaGeneration);
    fixture.componentRef.setInput('client', { authorization: vi.fn(async () => access) } as unknown as ProductClient);
    fixture.componentRef.setInput('initialOperation', 'speech-to-text');
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.capabilities.set(asrCatalog);
    page.language.set('zh-CN');
    const wav = new Uint8Array(108);
    const selectClip = () => {
      const file = new NodeFile([wav], 'clip.wav', { type: 'audio/x-wav' });
      return page.selectFile({ target: { files: [file], value: '' } } as unknown as Event);
    };
    const upload = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({
        id: taskId,
        mediaType: 'audio/wav',
        bytes: wav.length,
        durationMs: 1,
        sha256: 'a'.repeat(64),
        expiresAt: new Date(Date.now() + 60000).toISOString()
      })
    );
    await selectClip();
    expect(page.error()).toContain('PCM WAV');
    expect(upload).not.toHaveBeenCalled();
    const header = new DataView(wav.buffer);
    wav.set(new TextEncoder().encode('RIFF'));
    wav.set(new TextEncoder().encode('WAVEfmt '), 8);
    wav.set(new TextEncoder().encode('data'), 36);
    header.setUint32(16, 16, true);
    header.setUint16(20, 1, true);
    header.setUint16(22, 1, true);
    header.setUint32(24, 32000, true);
    header.setUint32(28, 64000, true);
    header.setUint16(32, 2, true);
    header.setUint16(34, 16, true);
    header.setUint32(40, 64, true);
    await selectClip();
    expect(page.error()).toContain('WAV');
    expect(upload).not.toHaveBeenCalled();
    header.setUint32(4, 100, true);
    await selectClip();
    expect(page.error()).toBe('');
    expect(page.inputName()).toBe('clip.wav');
    expect(page.language()).toBe('zh-CN');
    expect(upload).toHaveBeenCalledOnce();
  });

  it('ASR 上传引用变化后会重新计算提交状态', async () => {
    vi.spyOn(MediaGeneration.prototype, 'loadCapabilities').mockResolvedValue();
    const fixture = TestBed.createComponent(MediaGeneration);
    const { store } = storeStub();
    fixture.componentRef.setInput('client', { authorization: vi.fn(async () => access) } as unknown as ProductClient);
    fixture.componentRef.setInput('store', store);
    fixture.componentRef.setInput('authReady', true);
    fixture.componentRef.setInput('initialOperation', 'speech-to-text');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.capabilities.set(asrCatalog);

    const component = fixture.componentInstance as unknown as {
      inputReference: WritableSignal<AudioInputReference | null>;
    };
    expect(fixture.componentInstance.canSubmit()).toBe(false);
    component.inputReference.set({
      id: '10000000-0000-4000-8000-000000000011',
      mediaType: 'audio/wav',
      bytes: 76,
      durationMs: 1_000,
      sha256: 'a'.repeat(64),
      expiresAt: '2026-11-20T01:00:00.000Z'
    });
    expect(fixture.componentInstance.canSubmit()).toBe(true);
  });
});

describe('多模态媒体保存重试', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it.each([
    ['text-to-speech', 'saveMediaResult'],
    ['speech-to-text', 'saveTranscript'],
    ['text-to-video', 'saveMediaResult']
  ] as const)('%s 重试只写本机并确认一次', async (operation, method) => {
    vi.spyOn(MediaGeneration.prototype, 'loadCapabilities').mockResolvedValue();
    const fixture = TestBed.createComponent(MediaGeneration);
    const { store, savePreferences } = storeStub();
    const client = { authorization: vi.fn(async () => access) } as unknown as ProductClient;
    fixture.componentRef.setInput('client', client);
    fixture.componentRef.setInput('store', store);
    fixture.componentRef.setInput('workspaceKey', 'fixture-workspace');
    fixture.componentRef.setInput('authReady', true);
    fixture.detectChanges();

    const current = mediaTask(operation);
    expect(() => validateGenerationJobSummary(current.task)).not.toThrow();
    fixture.componentInstance.task.set(current.task as never);
    fixture.componentInstance.result.set(current.result as never);
    Object.assign(fixture.componentInstance, {
      resultBlob: current.blob,
      settlement: { confirm: vi.fn(async () => undefined), discard: vi.fn(async () => undefined) }
    });

    await fixture.componentInstance.retrySave();

    expect(fixture.componentInstance.error()).toBe('');
    const saveCall = method === 'saveTranscript' ? store.saveTranscript : store.saveMediaResult;
    expect(saveCall).toHaveBeenCalledOnce();
    expect(store.markMediaSubmissionHandled).toHaveBeenCalledOnce();
    expect(savePreferences).toHaveBeenCalled();
    const taskJournal = JSON.parse((await store.preference('tasks-v1'))?.payload ?? '[]') as Array<
      Record<string, unknown>
    >;
    expect(taskJournal[0]?.['providerRequestId']).toBe('provider-request-01');
    expect(fixture.componentInstance.saved()).toBe(true);
    expect(fixture.componentInstance.error()).toBe('');
  });
});
