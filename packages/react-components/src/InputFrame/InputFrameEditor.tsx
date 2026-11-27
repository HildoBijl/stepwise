import type { ReactNode } from 'react'
import { Box } from '@mui/material'

import { type FeedbackTone, FeedbackIcon } from '../FeedbackIcon.tsx'

import { outlineClass } from './styles.ts'

type InputFrameEditorProps = {
	children: ReactNode
	filled: boolean
	disabled: boolean
	feedbackTone?: FeedbackTone
	feedbackColor: string
	feedbackOpacity: number
}

export function InputFrameEditor({ children, filled, disabled, feedbackTone, feedbackColor, feedbackOpacity }: InputFrameEditorProps) {
	return <Box className="InputFrame-editor" sx={{
		display: 'flex', alignItems: 'center', position: 'relative', minWidth: 0, minHeight: '2.8rem',
		boxSizing: 'border-box', px: 1.5, py: 0.75, borderRadius: 1, gap: 0.75,
		backgroundColor: disabled ? 'action.disabledBackground' : 'background.paper',
		color: disabled ? 'text.disabled' : 'text.primary',
	}}>
		<span className={outlineClass} aria-hidden="true" />
		<Box sx={{ display: 'flex', alignItems: 'center', flex: '1 1 0', minWidth: 0, position: 'relative', top: filled ? '1px' : 0 }}>{children}</Box>
		{feedbackTone && <FeedbackIcon tone={feedbackTone} sx={{ color: feedbackColor, flexShrink: 0, fontSize: '1.4rem', opacity: feedbackOpacity }} />}
	</Box>
}
