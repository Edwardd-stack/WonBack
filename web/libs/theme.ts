'use client';
import Link from 'next/link';
import { createTheme } from '@mui/material/styles';

interface Surface {
	/** Quiet blocks on the page. */
	soft: string;
	/** Behind blue text: badges and the chosen day. */
	badge: string;
	field: string;
}
/** Colours of the working-time bars. Night is always named in the text too, never by colour alone. */
interface Work {
	regular: string;
	overtime: string;
	holiday: string;
	night: string;
}
declare module '@mui/material/styles' {
	interface Palette {
		surface: Surface;
		work: Work;
	}
	interface PaletteOptions {
		surface: Surface;
		work: Work;
	}
}
declare module '@mui/material/Button' {
	interface ButtonPropsVariantOverrides {
		soft: true;
	}
}

export const theme = createTheme({
	cssVariables: { colorSchemeSelector: 'data-theme' },
	colorSchemes: {
		light: {
			palette: {
				primary: { main: '#1A4FE0', light: '#1A4FE0', dark: '#123AAB', contrastText: '#FFFFFF' },
				error: { main: '#C2281D' },
				background: { default: '#FFFFFF', paper: '#FFFFFF' },
				text: { primary: '#12151C', secondary: '#596172' },
				divider: '#E6E9EF',
				surface: { soft: '#F3F5F9', badge: '#E6EDFF', field: '#C9D0DC' },
				work: { regular: '#5B86F0', overtime: '#E8590C', holiday: '#0F8A6D', night: '#272B6B' },
			},
		},
		dark: {
			palette: {
				primary: { main: '#3D6BF2', light: '#8FB2FF', dark: '#2F59D6', contrastText: '#FFFFFF' },
				error: { main: '#FF9A8F' },
				background: { default: '#10141B', paper: '#1C222C' },
				text: { primary: '#F2F4F8', secondary: '#A6B0C0' },
				divider: '#2C3440',
				surface: { soft: '#1C222C', badge: '#22305A', field: '#465062' },
				work: { regular: '#5B86F0', overtime: '#FF9A5E', holiday: '#4CC9A6', night: '#DCD4FF' },
			},
		},
	},
	shape: { borderRadius: 14 },
	typography: {
		fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
		fontWeightRegular: 500,
		fontWeightMedium: 700,
		fontWeightBold: 800,
		h1: { fontSize: 24, fontWeight: 800, lineHeight: 1.35, letterSpacing: '-0.02em' },
		h2: { fontSize: 18, fontWeight: 700, lineHeight: 1.4 },
		h3: { fontSize: 16, fontWeight: 700, lineHeight: 1.4 },
		body1: { fontSize: 16, lineHeight: 1.45 },
		body2: { fontSize: 14, lineHeight: 1.45 },
		button: { fontSize: 17, fontWeight: 700, textTransform: 'none' },
	},
	components: {
		MuiCssBaseline: {
			styleOverrides: { body: { wordBreak: 'keep-all', overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' } },
		},
		// `href` on a button or an icon button changes the page without a full load.
		MuiButtonBase: { defaultProps: { LinkComponent: Link } },
		MuiButton: {
			defaultProps: { disableElevation: true },
			styleOverrides: {
				root: { minHeight: 56, padding: '8px 20px', lineHeight: 1.25, textAlign: 'center' },
				sizeSmall: { minHeight: 44, fontSize: 15 },
			},
			variants: [
				{
					props: { variant: 'soft' },
					style: ({ theme: { vars } }) => ({
						backgroundColor: vars!.palette.surface.soft,
						color: vars!.palette.text.primary,
						'&:hover': { backgroundColor: vars!.palette.surface.badge },
					}),
				},
				{
					props: { variant: 'text' },
					style: ({ theme: { vars } }) => ({ color: vars!.palette.primary.light }),
				},
			],
		},
		MuiIconButton: { styleOverrides: { root: { width: 44, height: 44, color: 'inherit' } } },
		MuiOutlinedInput: {
			styleOverrides: {
				root: { minHeight: 56 },
				notchedOutline: ({ theme: { vars } }) => ({ borderColor: vars!.palette.surface.field }),
			},
		},
		MuiLink: {
			styleOverrides: { root: ({ theme: { vars } }) => ({ color: vars!.palette.primary.light, fontWeight: 700 }) },
		},
		MuiFormHelperText: { styleOverrides: { root: { fontSize: 14, marginInline: 2 } } },
	},
});
