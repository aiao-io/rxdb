export default {
  entities: ['./entities/*.entity.ts'],
  outDir: './src/app/model-designer/models',
  repositoryGenerators: ['@aiao/rx-plugin-tree/generator#TreeRepositoryGenerator'],
  relationQueryDeep: 10
};
