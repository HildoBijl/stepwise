import type { ReactNode } from 'react'
import { Box, Container, darken } from '@mui/material'

type VirtualKeyboardKeypadProps = {
	id: string
	expanded: boolean
	interactive: boolean
	children: ReactNode
}

export function VirtualKeyboardKeypad({ id, expanded, interactive, children }: VirtualKeyboardKeypadProps) {
	return <Box id={id} inert={!interactive} aria-hidden={!interactive || undefined} sx={theme => ({
		display: 'grid', gridTemplateRows: expanded ? '1fr' : '0fr', bgcolor: 'primary.main',
		pointerEvents: interactive ? 'auto' : 'none', transition: theme.transitions.create('grid-template-rows'),
		'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
	})}>
		<Box sx={{ minHeight: 0, overflow: 'hidden' }}>
			<Container maxWidth="lg" disableGutters sx={theme => ({
				px: 1.5,
				py: '0.9rem',
				color: 'primary.contrastText',
				'& button': {
					display: 'grid',
					placeItems: 'center',
					minWidth: 0,
					width: '100%',
					aspectRatio: '1 / 1',
					font: 'inherit',
					border: 0,
					borderRadius: '16.67%',
					p: 0,
					color: 'inherit',
					bgcolor: 'primary.light',
					boxShadow: theme.shadows[4],
					cursor: 'pointer',
					'@media (hover: hover)': { '&:hover:not(:disabled)': { bgcolor: darken(theme.palette.primary.light, 0.08) } },
					'&:active:not(:disabled)': { bgcolor: 'primary.dark' },
					'&:disabled': { bgcolor: 'primary.dark', color: 'primary.main', pointerEvents: 'none' },
					'& svg': { display: 'block', width: '60%', height: '60%', overflow: 'visible' },
				},
			})}>{children}</Container>
		</Box>
	</Box>
}
