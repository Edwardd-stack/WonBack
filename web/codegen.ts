import type { CodegenConfig } from '@graphql-codegen/cli';

/** Types for every query, taken from the schema of the API. Run `npm run codegen` after a change of either. */
const config: CodegenConfig = {
	schema: '../server/schema.gql',
	documents: ['apollo/**/*.ts'],
	generates: {
		'./gql/': {
			preset: 'client',
			presetConfig: { fragmentMasking: false },
			config: {
				enumType: 'string-literal',
				enumsAsTypes: true,
				scalars: { DateTime: 'string', Upload: 'File' },
				useTypeImports: true,
			},
		},
	},
};

export default config;
