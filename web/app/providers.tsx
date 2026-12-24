'use client';
import { useState, type ReactNode } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { createClient } from '@/apollo/client';
import { theme } from '@/libs/theme';

export const Providers = ({ children }: { children: ReactNode }) => {
	const [client] = useState(createClient);
	return (
		<ThemeProvider theme={theme} defaultMode="system">
			<CssBaseline enableColorScheme />
			<ApolloProvider client={client}>{children}</ApolloProvider>
		</ThemeProvider>
	);
};
