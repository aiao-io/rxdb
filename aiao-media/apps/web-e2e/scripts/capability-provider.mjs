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
  if (['/v1/images/edits', '/v1/images/generations', '/v1/interactions'].includes(url.pathname))
    return imageResponse(request, url.pathname);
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

async function imageResponse(request, path) {
  if (path === '/v1/interactions') {
    const body = await request.json();
    if (
      request.headers.get('x-goog-api-key') === 'local-image-fixture' &&
      body.model === 'fixture-gemini' &&
      body.store === false &&
      body.input?.length === 1 &&
      body.input[0].type === 'text' &&
      body.input[0].text === '宽屏风景' &&
      body.response_format?.aspect_ratio === '16:9' &&
      body.response_format.image_size === '2K' &&
      body.response_format.mime_type === 'image/jpeg' &&
      body.generation_config?.thinking_level === 'high'
    )
      return Response.json({
        steps: [
          { type: 'model_output', content: [{ type: 'image', mime_type: 'image/jpeg', data: FIXTURE_IMAGE_JPEG }] }
        ]
      });
  } else if (request.headers.get('authorization') === 'Bearer local-image-fixture') {
    const edit = path === '/v1/images/edits';
    const fields = edit ? Object.fromEntries(await request.formData()) : await request.json();
    const file = fields.image;
    const hash =
      file instanceof File ?
        new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())).toHex()
      : '';
    if (
      fields.model === 'fixture-gpt' &&
      fields.size === '1536x1024' &&
      fields.quality === 'high' &&
      fields.output_format === 'png' &&
      Number(fields.n) === 1 &&
      (edit ? hash && fields.prompt === file.type + ' ' + hash : fields.prompt === '移除参考图片' && !file)
    )
      return Response.json({ data: [{ b64_json: FIXTURE_IMAGE_PNG }] });
  }
  return new Response(null, { status: 400 });
}
