import { runBigIntBinaryEncryptedSuite } from '@aiao/rxio-test/encrypted';

import { sqliteaiEncryptedFactory } from './sqliteai-factory.js';

runBigIntBinaryEncryptedSuite({ factory: sqliteaiEncryptedFactory });
