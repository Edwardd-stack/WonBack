'use client';
import { useId, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import MenuItem from '@mui/material/MenuItem';
import TextField, { type TextFieldProps } from '@mui/material/TextField';

const Label = ({ id, htmlFor, children }: { id?: string; htmlFor?: string; children: ReactNode }) => (
	<Box component={htmlFor ? 'label' : 'span'} {...{ id, htmlFor }} sx={{ fontSize: 15, fontWeight: 700 }}>
		{children}
	</Box>
);

type FieldProps = Omit<TextFieldProps, 'onChange' | 'label' | 'value'> & {
	label: ReactNode;
	value: string;
	onChange: (value: string) => void;
	unit?: string;
};

/** The label stays above the field, where it can also hold a long Uzbek or English text. */
export const Field = ({ label, onChange, unit, id, ...props }: FieldProps) => {
	const ownId = useId();
	const labelId = `${id ?? ownId}-label`;
	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, flex: 1, minWidth: 0 }}>
			<Label id={labelId} htmlFor={id ?? ownId}>
				{label}
			</Label>
			<TextField
				id={id ?? ownId}
				fullWidth
				onChange={({ target }) => onChange(target.value)}
				{...props}
				slotProps={{
					...props.slotProps,
					// A select is drawn without a form element, so `htmlFor` alone gives it no name.
					select: { labelId },
					input: unit
						? { endAdornment: <Box sx={{ color: 'text.secondary', pl: 1, whiteSpace: 'nowrap' }}>{unit}</Box> }
						: {},
				}}
			/>
		</Box>
	);
};

const digitsOf = (value: string) => value.replace(/\D/g, '');

/** Digits only, shown in groups: 11,000. The value is the plain number as text. */
export const NumberField = ({ value, onChange, maxLength = 9, ...props }: FieldProps & { maxLength?: number }) => (
	<Field
		{...props}
		value={value && Number(value).toLocaleString('en-US')}
		onChange={(text) => onChange(digitsOf(text).slice(0, maxLength))}
		slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'off' } }}
	/>
);

export const SelectField = <T extends string>({
	options,
	onChange,
	...props
}: Omit<FieldProps, 'onChange' | 'value'> & {
	value: T | '';
	onChange: (value: T) => void;
	options: { value: T; label: string }[];
}) => (
	<Field {...props} select onChange={(value) => onChange(value as T)}>
		{options.map(({ value, label }) => (
			<MenuItem key={value} value={value} sx={{ minHeight: 44 }}>
				{label}
			</MenuItem>
		))}
	</Field>
);

interface ChoiceProps<T extends string> {
	label?: ReactNode;
	/** For a group whose name is not shown. */
	ariaLabel?: string;
	options: { value: T; label: ReactNode }[];
	help?: ReactNode;
	columns?: number;
}

const chipSx = (selected: boolean) =>
	({
		position: 'relative',
		display: 'grid',
		placeItems: 'center',
		textAlign: 'center',
		minHeight: 48,
		px: 1,
		borderRadius: 0.85,
		fontSize: 15,
		fontWeight: 700,
		cursor: 'pointer',
		bgcolor: selected ? 'primary.main' : 'surface.soft',
		color: selected ? 'primary.contrastText' : 'text.primary',
		'&:has(:focus-visible)': { outline: '3px solid', outlineColor: 'primary.light', outlineOffset: 2 },
	}) as const;

const hiddenInputSx = {
	position: 'absolute',
	opacity: 0,
	inset: 0,
	width: '100%',
	height: '100%',
	m: 0,
	cursor: 'pointer',
};

const Group = ({
	label,
	ariaLabel,
	help,
	columns,
	count,
	children,
}: {
	label?: ReactNode;
	ariaLabel?: string;
	help?: ReactNode;
	columns?: number;
	count: number;
	children: ReactNode;
}) => (
	<Box component="fieldset" aria-label={label ? undefined : ariaLabel} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
		{label && (
			<Box component="legend" sx={{ p: 0, mb: 0.75, fontSize: 15, fontWeight: 700 }}>
				{label}
			</Box>
		)}
		<Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns ?? count}, minmax(0, 1fr))`, gap: 1 }}>
			{children}
		</Box>
		{help && <FormHelperText sx={{ mt: 0.75 }}>{help}</FormHelperText>}
	</Box>
);

/** A real radio button or checkbox under the drawn one, so that the keyboard and screen readers work as usual. */
const Chip = ({
	type,
	name,
	checked,
	onChange,
	children,
}: {
	type: 'radio' | 'checkbox';
	name?: string;
	checked: boolean;
	onChange: () => void;
	children: ReactNode;
}) => (
	<Box component="label" sx={chipSx(checked)}>
		<Box component="input" {...{ type, name, checked, onChange }} sx={hiddenInputSx} />
		{children}
	</Box>
);

export const Choice = <T extends string>({
	value,
	onChange,
	options,
	...props
}: ChoiceProps<T> & { value: T | null; onChange: (value: T) => void }) => {
	const name = useId();
	return (
		<Group {...props} count={options.length}>
			{options.map((option) => (
				<Chip
					key={option.value}
					type="radio"
					name={name}
					checked={option.value === value}
					onChange={() => onChange(option.value)}
				>
					{option.label}
				</Chip>
			))}
		</Group>
	);
};

export const MultiChoice = <T extends string>({
	value,
	onChange,
	options,
	...props
}: ChoiceProps<T> & { value: T[]; onChange: (value: T[]) => void }) => (
	<Group {...props} count={options.length}>
		{options.map((option) => {
			const checked = value.includes(option.value);
			return (
				<Chip
					key={option.value}
					type="checkbox"
					checked={checked}
					onChange={() => onChange(checked ? value.filter((v) => v !== option.value) : [...value, option.value])}
				>
					{option.label}
				</Chip>
			);
		})}
	</Group>
);

export const Check = ({
	checked,
	onChange,
	label,
	help,
}: {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label: ReactNode;
	help?: ReactNode;
}) => {
	const id = useId();
	return (
		<FormControlLabel
			sx={{ alignItems: 'flex-start', m: 0, gap: 0.5 }}
			control={
				<Checkbox
					checked={checked}
					onChange={(_, value) => onChange(value)}
					slotProps={{ input: { 'aria-describedby': help ? id : undefined } }}
					sx={{
						mt: -1.25,
						ml: -1.25,
						width: 44,
						height: 44,
						color: 'surface.field',
						'&.Mui-checked': { color: 'primary.light' },
					}}
				/>
			}
			label={
				<>
					<Box sx={{ fontWeight: 700 }}>{label}</Box>
					{help && (
						<Box id={id} sx={{ fontSize: 14, color: 'text.secondary' }}>
							{help}
						</Box>
					)}
				</>
			}
		/>
	);
};
