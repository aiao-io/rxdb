/// <reference lib="webworker" />

import { SqliteClient } from '@aiao/rxio-adapter-sqlite-wasm';
import { expose } from 'comlink';

const client = new SqliteClient();

expose(client);
