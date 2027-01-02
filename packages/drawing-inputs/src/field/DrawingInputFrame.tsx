import type { ComponentProps, ReactNode } from 'react'
import { type SxProps, type Theme, Box } from '@mui/material'

import { type FieldFeedback, FeedbackIcon, getFeedbackPresentation } from '@step-wise/input-components'

type DrawingInputFrameProps = {
	children: ReactNode
	controls: ReactNode
	feedback: FieldFeedback | undefined
	feedbackId: string
	active: boolean
	width: number | 'none'
	alignment: 'left' | 'center' | 'right'
	sx?: SxProps<Theme>
	focusProps: ComponentProps<'div'>
}

// The frame around the drawing input, including the border, feedback icon, and controls.
export function DrawingInputFrame({ children, controls, feedback, feedbackId, active, width, alignment, sx, focusProps }: DrawingInputFrameProps) {
	const { message, tone, stale, invalid } = getFeedbackPresentation(feedback)
	const color = tone && !stale ? `${tone}.main` : 'text.secondary'
	return <Box
		sx={[
			{
				width: '100%',
				maxWidth: width === 'none' ? undefined : `${width}px`,
				minWidth: 0,
				ml: alignment === 'left' ? 0 : 'auto',
				mr: alignment === 'right' ? 0 : 'auto',
			},
			...(Array.isArray(sx) ? sx : [sx ?? {}]),
		]}
	>
		<Box
			{...focusProps}
			aria-describedby={message != null ? feedbackId : undefined}
			aria-invalid={invalid || undefined}
			sx={theme => ({
				position: 'relative',
				overflow: 'hidden',
				isolation: 'isolate',
				border: '1px solid',
				borderColor: color,
				borderRadius: 1,
				'--drawing-input-background': theme.palette.background.paper,
				bgcolor: 'var(--drawing-input-background)',
				outline: 0,
				boxShadow: active ? `0 0 0.25em ${tone && !stale ? theme.palette[tone].main : theme.palette.text.secondary}` : undefined,
			})}
		>
			{children}
			{tone && <FeedbackIcon tone={tone} aria-hidden="true" sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1, color, opacity: stale ? 0.3 : 1, pointerEvents: 'none' }} />}
			{controls}
		</Box>
		{message != null && <Box id={feedbackId} role={invalid ? 'alert' : 'status'} sx={{ color, opacity: stale ? 0.3 : 1, px: 0.75, pt: '0.1em', fontSize: '0.75em', lineHeight: 1.2, letterSpacing: '0.03em' }}>
			{message}
		</Box>}
	</Box>
}
