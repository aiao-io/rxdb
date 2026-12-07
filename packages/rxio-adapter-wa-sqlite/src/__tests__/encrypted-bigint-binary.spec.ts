import { runBigIntBinaryEncryptedSuite } from '@aiao/rxio-test/encrypted';

import { waSqliteEncryptedFactory } from './wa-sqlite-factory.js';

runBigIntBinaryEncryptedSuite({ factory: waSqliteEncryptedFactory });
