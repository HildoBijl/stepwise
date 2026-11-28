import type { ReactNode } from 'react'
import { Box, alpha } from '@mui/material'

import { type FeedbackTone, FeedbackIcon } from '../feedback/FeedbackIcon.tsx'

import { outlineClass, warningFlashDuration, warningFlashPeak, warningFlashReducedMotion } from './styles.ts'

type InputFrameEditorProps = {
	children: ReactNode
	filled: boolean
	disabled: boolean
	feedbackTone?: FeedbackTone
	feedbackColor: string
	feedbackOpacity: number
	warningFlashKey?: number
}

export function InputFrameEditor({ children, filled, disabled, feedbackTone, feedbackColor, feedbackOpacity, warningFlashKey }: InputFrameEditorProps) {
	const flash = !disabled && warningFlashKey !== undefined
	return <Box className="InputFrame-editor" sx={{
		display: 'flex', alignItems: 'center', position: 'relative', minWidth: 0, minHeight: '2.8rem',
		boxSizing: 'border-box', px: 1.5, py: 0.75, borderRadius: 1, gap: 0.75,
		backgroundColor: disabled ? 'action.disabledBackground' : 'background.paper',
		color: flash ? 'inherit' : disabled ? 'text.disabled' : 'text.primary',
	}}>
		<span className={outlineClass} aria-hidden="true" />
		{flash && <Box key={warningFlashKey} component="span" className="InputFrame-warningFlash" aria-hidden="true" sx={{
			position: 'absolute',
			inset: 0,
			pointerEvents: 'none',
			borderRadius: 'inherit',
			backgroundColor: theme => alpha(theme.palette.warning.main, 0.07),
			opacity: 0,
			animation: `InputFrame-warningFlash ${warningFlashDuration}`,
			'@keyframes InputFrame-warningFlash': {
				'0%, 100%': { opacity: 0 },
				[warningFlashPeak]: { opacity: 1 },
			},
			'@media (prefers-reduced-motion: reduce)': {
				animation: `InputFrame-warningFlashReduced ${warningFlashReducedMotion}`,
			},
			'@keyframes InputFrame-warningFlashReduced': {
				from: { opacity: 1 },
				to: { opacity: 0 },
			},
		}} />}
		<Box sx={{ display: 'flex', alignItems: 'center', flex: '1 1 0', minWidth: 0, position: 'relative', top: filled ? '1px' : 0, ...(flash && { color: 'text.primary' }) }}>{children}</Box>
		{feedbackTone && <FeedbackIcon tone={feedbackTone} sx={{ color: feedbackColor, flexShrink: 0, fontSize: '1.4rem', opacity: feedbackOpacity }} />}
	</Box>
}
