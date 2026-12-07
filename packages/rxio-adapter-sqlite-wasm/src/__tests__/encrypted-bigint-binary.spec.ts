import { runBigIntBinaryEncryptedSuite } from '@aiao/rxio-test/encrypted';

import { sqliteWasmEncryptedFactory } from './sqlite-wasm-factory.js';

runBigIntBinaryEncryptedSuite({ factory: sqliteWasmEncryptedFactory });
