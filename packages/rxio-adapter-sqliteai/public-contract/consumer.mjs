/** @type {import('@aiao/rxio-adapter-sqliteai').SqliteaiOptions} */
export const sqliteaiOptionsContract = {
  opfs: true,
  opfsFallback: 'throw'
};

/**
 * @param {import('@aiao/rxio-adapter-sqliteai').GenerateSqlResult} result
 * @returns {import('@aiao/rxio-adapter-sqliteai').GenerateSqlResult}
 */
export const acceptGenerateSqlResult = result => result;
