import type { ReactNode } from 'react'
import { ButtonBase } from '@mui/material'

type VirtualKeyboardTabProps = {
	label: string
	controls: string
	active: boolean
	onClick: () => void
	children: ReactNode
}

// A tab label for the in-app keyboard.
export function VirtualKeyboardTab({ label, controls, active, onClick, children }: VirtualKeyboardTabProps) {
	return <ButtonBase type="button" disableRipple aria-label={label} aria-expanded={active} aria-controls={controls} onClick={onClick} sx={{
		position: 'relative',
		isolation: 'isolate',
		zIndex: active ? 2 : 1, mx: 0.35, px: 1,
		height: '2.2rem',
		minWidth: '2.6rem',
		gap: 0.25,
		pointerEvents: 'auto',
		color: 'primary.contrastText',
		backgroundColor: active ? 'primary.main' : 'primary.light',
		'&:hover': { backgroundColor: 'primary.main' },
		'&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: '-4px' },
		'&::before, &::after': { content: '""', position: 'absolute', insetBlock: 0, width: '0.9rem', zIndex: -1, backgroundColor: 'inherit' },
		'&::before': { left: '-0.45rem', transform: 'skewX(-10deg)', borderTopLeftRadius: '0.5rem' },
		'&::after': { right: '-0.45rem', transform: 'skewX(10deg)', borderTopRightRadius: '0.5rem' },
	}}>
		{children}
	</ButtonBase>
}
