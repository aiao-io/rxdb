import { CODING_EFFORT_LEVELS, MODEL_ID } from './operator-config.mjs';

const MAX_MODELS = 100;
const MODEL_TIMEOUT_MS = 8000;

function availableEfforts(capability, allowed) {
  if (!capability) return allowed;
  if (capability.supported === false) return [];
  return allowed.filter(level => capability[level]?.supported === true);
}

async function readCatalog(env, efforts, allowed, lifetime) {
  if (!env?.ANTHROPIC_API_KEY && !env?.ANTHROPIC_AUTH_TOKEN) throw new Error('Model credentials unavailable');
  const base = env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com';
  const url = new URL(`${base.replace(/\/+$/u, '')}/v1/models`);
  url.searchParams.set('limit', String(MAX_MODELS));
  const headers = {
    'anthropic-version': '2023-06-01',
    ...(env.ANTHROPIC_API_KEY ?
      { 'x-api-key': env.ANTHROPIC_API_KEY }
    : { Authorization: `Bearer ${env.ANTHROPIC_AUTH_TOKEN}` })
  };
  const signal = AbortSignal.any([lifetime, AbortSignal.timeout(MODEL_TIMEOUT_MS)]);
  const models = new Map();
  const cursors = new Set();
  let hasMore = true;
  while (hasMore) {
    const response = await fetch(url, { headers, signal, redirect: 'error' });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error('Model catalog unavailable');
    }
    const { data, has_more: more, last_id: cursor } = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid model catalog');
    for (const row of data) {
      if (typeof row?.id !== 'string' || !MODEL_ID.test(row.id) || models.has(row.id)) continue;
      if (allowed && !allowed.has(row.id)) continue;
      models.set(row.id, availableEfforts(row.capabilities?.effort, efforts));
      if (models.size === MAX_MODELS) return models;
    }
    hasMore = more === true;
    if (!hasMore) break;
    if (typeof cursor !== 'string' || !MODEL_ID.test(cursor) || cursors.has(cursor))
      throw new Error('Invalid model cursor');
    cursors.add(cursor);
    url.searchParams.set('after_id', cursor);
  }
  return models;
}

export function codingModelSettings({ env, models, efforts = CODING_EFFORT_LEVELS }, signal, send) {
  const allowed = models && new Set(models);
  let catalog = new Map();
  let modelCatalog = 'idle';
  let chosenModel = null;
  let effort = null;
  let refreshing;
  const model = () => chosenModel ?? catalog.keys().next().value ?? null;
  const levels = () => catalog.get(model()) ?? efforts;

  function settings() {
    return {
      models: [...catalog.keys()],
      efforts: levels(),
      model: model(),
      effort,
      modelCatalog
    };
  }

  function publish() {
    send({ kind: 'settings_changed', ...settings() });
  }

  function refresh() {
    if (signal.aborted) return;
    if (refreshing) return refreshing;
    modelCatalog = 'loading';
    publish();
    refreshing = readCatalog(env, efforts, allowed, signal)
      .then(
        rows => {
          catalog = rows;
          if (!catalog.has(chosenModel)) chosenModel = null;
          if (!levels().includes(effort)) effort = null;
          modelCatalog = 'ready';
        },
        () => {
          modelCatalog = 'unavailable';
        }
      )
      .finally(() => {
        refreshing = undefined;
        if (!signal.aborted) publish();
      });
    return refreshing;
  }

  function update(frame) {
    if (frame.refreshModels === true) return refresh();
    if (frame.model === null || catalog.has(frame.model)) chosenModel = frame.model;
    if (!levels().includes(effort)) effort = null;
    if (frame.effort === null || levels().includes(frame.effort)) effort = frame.effort;
    publish();
  }

  function selection() {
    const selected = model();
    if (selected === null && (allowed || modelCatalog !== 'idle')) return null;
    return { model: selected, effort };
  }

  return { settings, update, pending: () => refreshing, selection };
}
