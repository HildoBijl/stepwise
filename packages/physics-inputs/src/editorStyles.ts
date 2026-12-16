import type { Theme } from '@mui/material'

export const physicsDisplayStyles = {
	fontFamily: 'KaTeX_Main, "Times New Roman", serif', fontSize: '1.1em', lineHeight: 1.6,
} as const

export function physicsEditorStyles(disabled: boolean, focused: boolean, hasLabel: boolean) {
	return {
		position: 'relative', width: '100%', minWidth: 0, outline: 0, whiteSpace: 'pre',
		overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none',
		...physicsDisplayStyles,
		cursor: disabled ? 'default' : 'text',
		'&[contenteditable="true"]:focus:has([data-unit-active-slot])': {
			caretColor: 'transparent',
			'& [data-unit-active-slot]::after': {
				content: '""', position: 'absolute', pointerEvents: 'none',
				left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
				width: '1px', height: '1em', backgroundColor: 'currentColor',
				animation: 'unitSlotCaretBlink 1.1s step-end infinite',
				'@media (prefers-reduced-motion: reduce)': { animation: 'none' },
			},
		},
		'@keyframes unitSlotCaretBlink': { '50%': { opacity: 0 } },
		'&[data-placeholder]::before': {
			content: 'attr(data-placeholder)', position: 'absolute', insetInlineStart: 0, pointerEvents: 'none', userSelect: 'none',
			fontFamily: (theme: Theme) => theme.typography.fontFamily, fontSize: (theme: Theme) => theme.typography.body1.fontSize,
			opacity: hasLabel && !focused ? 0 : 0.3,
			transition: (theme: Theme) => theme.transitions.create('opacity', { duration: 200 }),
		},
	} as const
}
