Deno.serve(async request => {
  if (new URL(request.url).pathname === '/health') return new Response('ready');
  const worker = await EdgeRuntime.userWorkers.create({
    servicePath: '/trial/delay',
    memoryLimitMb: 150,
    workerTimeoutMs: 60000,
    noModuleCache: false,
    importMapPath: null,
    envVars: []
  });
  try {
    return await worker.fetch(request);
  } catch {
    return new Response('user-worker-stopped', { status: 503 });
  }
});
