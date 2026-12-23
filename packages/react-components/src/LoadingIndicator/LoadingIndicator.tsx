import type { ReactNode } from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'

export type LoadingIndicatorProps = {
	message?: ReactNode
}

// Display a loading indicator with a short initial delay and a gradual fade-in.
export function LoadingIndicator({ message }: LoadingIndicatorProps) {
	return <Box role={message === undefined ? undefined : 'status'} sx={{
		my: '3rem',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		gap: 2,
		textAlign: 'center',
		animation: 'loadingIndicatorFadeIn 1s ease-in 150ms both',
		'@keyframes loadingIndicatorFadeIn': { from: { opacity: 0 }, to: { opacity: 1 } },
		'@media (prefers-reduced-motion: reduce)': { animation: 'none' },
	}}>
		<CircularProgress color="primary" size={60} aria-hidden={message === undefined ? undefined : true} />
		{message !== undefined && <Typography component="div" color="text.secondary">{message}</Typography>}
	</Box>
}
