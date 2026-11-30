import type { Theme } from '@mui/material'

export function physicsEditorStyles(disabled: boolean, focused: boolean, hasLabel: boolean) {
	return {
		position: 'relative', width: '100%', minWidth: 0, outline: 0, whiteSpace: 'pre',
		overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none',
		fontFamily: 'KaTeX_Main, "Times New Roman", serif', fontSize: '1.1em', lineHeight: 1.6,
		cursor: disabled ? 'default' : 'text',
		'&[data-placeholder]::before': {
			content: 'attr(data-placeholder)', position: 'absolute', insetInlineStart: 0, pointerEvents: 'none', userSelect: 'none',
			fontFamily: (theme: Theme) => theme.typography.fontFamily, fontSize: (theme: Theme) => theme.typography.body1.fontSize,
			opacity: hasLabel && !focused ? 0 : 0.3,
			transition: (theme: Theme) => theme.transitions.create('opacity', { duration: 200 }),
		},
	} as const
}
