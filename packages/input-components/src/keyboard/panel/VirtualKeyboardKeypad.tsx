import type { ReactNode, Ref } from 'react'
import { Box, darken } from '@mui/material'

import { keyboardKeySize } from './VirtualKeyboardGrid.tsx'

const keyIconSize = `${keyboardKeySize * 0.6}px`

type VirtualKeyboardKeypadProps = {
	id: string
	expanded: boolean
	interactive: boolean
	contentRef: Ref<HTMLDivElement>
	height: number
	scale: number
	children: ReactNode
}

export function VirtualKeyboardKeypad({ id, expanded, interactive, contentRef, height, scale, children }: VirtualKeyboardKeypadProps) {
	return <Box id={id} inert={!interactive} aria-hidden={!interactive || undefined} sx={theme => ({
		display: 'grid',
		gridTemplateColumns: 'minmax(0, 1fr)',
		gridTemplateRows: expanded ? '1fr' : '0fr',
		bgcolor: 'primary.main',
		pointerEvents: interactive ? 'auto' : 'none',
		transition: theme.transitions.create('grid-template-rows'),
		'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
	})}>
		<Box sx={{ minHeight: 0, overflow: 'hidden' }}>
			<Box style={{ height }} sx={theme => ({
				transition: theme.transitions.create('height', { duration: theme.transitions.duration.standard / 2 }),
				'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
			})}>
				<Box ref={contentRef} style={{ transform: `translateX(-50%) scale(${scale})` }} sx={theme => ({
					position: 'relative',
					left: '50%',
					width: 'max-content',
					px: 1.5,
					py: '0.9rem',
					transformOrigin: 'top center',
					color: 'primary.contrastText',
					'& button': {
						display: 'grid',
						placeItems: 'center',
						minWidth: 0,
						width: `var(--VirtualKeyboardKey-width, ${keyboardKeySize}px)`,
						height: `${keyboardKeySize}px`,
						font: 'inherit',
						border: 0,
						borderRadius: `${keyboardKeySize / 6}px`,
						p: 0,
						color: 'inherit',
						bgcolor: 'primary.light',
						boxShadow: theme.shadows[4],
						cursor: 'pointer',
						'@media (hover: hover)': { '&:hover:not(:disabled)': { bgcolor: darken(theme.palette.primary.light, 0.08) } },
						'&:active:not(:disabled)': { bgcolor: 'primary.dark' },
						'&:disabled': { bgcolor: 'primary.dark', color: 'primary.main', pointerEvents: 'none' },
						'&[data-key-tone="secondary"]:not(:disabled)': { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
						'&[data-key-tone="secondary"]:hover:not(:disabled)': { bgcolor: 'secondary.dark' },
						'&[data-key-tone="secondary"]:disabled': { bgcolor: 'secondary.dark', color: 'secondary.light' },
						'& svg': { display: 'block', width: keyIconSize, height: keyIconSize, overflow: 'visible' },
					},
				})}>{children}</Box>
			</Box>
		</Box>
	</Box>
}
