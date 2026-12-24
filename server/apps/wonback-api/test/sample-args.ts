import {
	type GraphQLArgument,
	type GraphQLField,
	type GraphQLInputField,
	type GraphQLInputType,
	getNamedType,
	isEnumType,
	isInputObjectType,
	isLeafType,
	isListType,
	isNonNullType,
} from 'graphql';

/** Values by field name (`caseId`) or, where the name says too little, by type and field (`CaseUpdate._id`). */
export type Samples = Record<string, unknown>;

const SCALARS: Record<string, unknown> = {
	String: 'sample',
	Int: 1,
	Float: 1,
	Boolean: true,
	DateTime: '2026-03-02T00:00:00.000Z',
	Upload: null,
};

/** A value the schema accepts: every required field, and the optional ones that have a sample. */
const valueOf = (type: GraphQLInputType, samples: Samples): unknown => {
	if (isNonNullType(type)) return valueOf(type.ofType, samples);
	if (isListType(type)) return [valueOf(type.ofType, samples)];
	if (isEnumType(type)) return type.getValues()[0].name;
	if (isInputObjectType(type)) return fieldsOf(Object.values(type.getFields()), samples, type.name);
	return SCALARS[type.name];
};

const fieldsOf = (fields: readonly (GraphQLArgument | GraphQLInputField)[], samples: Samples, parent = '') =>
	Object.fromEntries(
		fields
			.map(({ name, type }) => {
				const key = [`${parent}.${name}`, name].find((candidate) => candidate in samples);
				if (key) return [name, samples[key]];
				return [name, isNonNullType(type) ? valueOf(type, samples) : undefined];
			})
			.filter(([, value]) => value !== undefined),
	) as Record<string, unknown>;

/** A complete request for any operation of the schema. */
export const requestFor = (kind: 'query' | 'mutation', field: GraphQLField<unknown, unknown>, samples: Samples) => {
	const names = field.args.map(({ name, type }) => `$${name}: ${String(type)}`);
	const args = field.args.map(({ name }) => `${name}: $${name}`);
	const head = names.length ? `(${names.join(', ')})` : '';
	const call = `${field.name}${args.length ? `(${args.join(', ')})` : ''}`;
	const selection = isLeafType(getNamedType(field.type)) ? '' : ' { __typename }';
	return {
		query: `${kind} ${head} { ${call}${selection} }`,
		variables: fieldsOf(field.args, samples),
		hasFile: field.args.some(({ name }) => name === 'file'),
	};
};
