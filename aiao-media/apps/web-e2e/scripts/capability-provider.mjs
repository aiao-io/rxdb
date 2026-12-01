export { Installation, PlatformCoordinator, RelayTask, default } from '../../api/src/local-first-worker.ts';

const original = globalThis.fetch;
const wav =
  '524946462419000057415645666d74201000000001000100007d000000fa0000020010006461746100190000' + '00'.repeat(6400);

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.origin === FIXTURE_SUPABASE_ORIGIN) return original(request);
  if (url.origin !== 'https://fixture-media.example.test' || request.method !== 'POST')
    return new Response(null, { status: 403 });
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))).toHex();
  if (url.pathname === '/v1/t2a_v2' && digest === TTS_CREDENTIAL_HASH) {
    const body = await request.json();
    if (body.model === 'speech-fixture' && body.voice_setting.voice_id === 'voice')
      return Response.json({ base_resp: { status_code: 0 }, data: { status: 2, audio: wav }, trace_id: 'tts_fixture' });
  }
  if (url.pathname === '/v1/speech_to_text' && digest === ASR_CREDENTIAL_HASH) {
    const form = await request.formData();
    const file = form.get('file');
    if (
      form.get('model') === 'asr-1.0' &&
      form.get('response_format') === 'json' &&
      !form.has('language') &&
      !request.headers.has('language') &&
      file instanceof File &&
      file.type === 'audio/wav' &&
      new TextDecoder().decode((await file.arrayBuffer()).slice(0, 4)) === 'RIFF'
    )
      return Response.json({ text: '隔离环境识别成功', duration: 0.5, trace_id: 'asr_fixture' });
  }
  return new Response(null, { status: 400 });
};
