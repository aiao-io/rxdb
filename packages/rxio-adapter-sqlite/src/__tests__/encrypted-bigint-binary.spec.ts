import { runBigIntBinaryEncryptedSuite } from '@aiao/rxio-test/encrypted';

import { sqliteOfficialEncryptedFactory } from './sqlite-official-factory.js';

runBigIntBinaryEncryptedSuite({ factory: sqliteOfficialEncryptedFactory });
