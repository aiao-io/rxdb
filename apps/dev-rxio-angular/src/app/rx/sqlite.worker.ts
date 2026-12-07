/// <reference lib="webworker" />

import { SqliteClient } from '@aiao/rxio-adapter-sqlite';
import { expose } from 'comlink';

const client = new SqliteClient();

expose(client);
