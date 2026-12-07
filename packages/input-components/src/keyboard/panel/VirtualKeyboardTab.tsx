import type { ReactNode } from 'react'
import { ButtonBase } from '@mui/material'

type VirtualKeyboardTabProps = {
	label: string
	controls: string
	active: boolean
	highlighted?: boolean
	onClick: () => void
	children: ReactNode
}

// A tab label for the in-app keyboard.
export function VirtualKeyboardTab({ label, controls, active, highlighted = active, onClick, children }: VirtualKeyboardTabProps) {
	return <ButtonBase type="button" disableRipple aria-label={label} aria-expanded={active} aria-controls={controls} onClick={onClick} sx={{
		position: 'relative',
		isolation: 'isolate',
		zoom: { xs: 0.8, sm: 1 },
		zIndex: highlighted ? 3 : 1, mx: '0.55rem', px: 1,
		height: '2.2rem',
		minWidth: '2.6rem',
		fontFamily: 'KaTeX_Main, "Times New Roman", serif',
		gap: 0.25,
		pointerEvents: 'auto',
		color: 'primary.contrastText',
		backgroundColor: highlighted ? 'primary.main' : 'primary.light',
		'&:hover': { zIndex: highlighted ? 3 : 2, backgroundColor: 'primary.main' },
		'&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: '-4px' },
		'&::before, &::after': { content: '""', position: 'absolute', insetBlock: 0, width: '0.9rem', zIndex: -1, backgroundColor: 'inherit' },
		'&::before': { left: '-0.45rem', transform: 'skewX(-10deg)', borderTopLeftRadius: '0.5rem' },
		'&::after': { right: '-0.45rem', transform: 'skewX(10deg)', borderTopRightRadius: '0.5rem' },
	}}>
		{children}
	</ButtonBase>
}
