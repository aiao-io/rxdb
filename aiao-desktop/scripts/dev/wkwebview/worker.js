self.onmessage = async ({ data: phase, origin }) => {
  if (origin && origin !== self.location.origin) return;
  const result = { isolated: self.crossOriginIsolated, sharedArrayBuffer: typeof SharedArrayBuffer };
  try {
    const root = await navigator.storage.getDirectory();
    const file = await root.getFileHandle('sync.bin', { create: phase === 'write' });
    const handle = await file.createSyncAccessHandle();
    try {
      if (phase === 'write') {
        handle.write(Uint8Array.of(42), { at: 0 });
        handle.flush();
      }
      const byte = new Uint8Array(1);
      result.syncAccess = handle.read(byte, { at: 0 }) === 1 && byte[0] === 42;
    } finally {
      handle.close();
    }
  } catch (error) {
    result.error = error.name;
    result.message = error.message;
  }
  self.postMessage(result);
};
