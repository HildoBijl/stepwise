import { type ReactNode, useState } from 'react'
import { type SxProps, type Theme, Box } from '@mui/material'

import type { FeedbackTone } from '../feedback/FeedbackIcon.tsx'

import { createInputFrameFieldStyles, labelOverhang } from './styles.ts'
import { InputFrameEditor } from './InputFrameEditor.tsx'
import { InputFrameFeedback } from './InputFrameFeedback.tsx'
import { InputFrameLabel } from './InputFrameLabel.tsx'

export interface InputFrameProps {
	readonly children: ReactNode
	readonly sx?: SxProps<Theme>

	readonly label?: ReactNode
	readonly prefix?: ReactNode

	readonly fullWidth?: boolean
	readonly htmlFor?: string
	readonly labelId?: string
	readonly filled?: boolean
	readonly disabled?: boolean
	readonly showFocus?: boolean

	readonly feedback?: ReactNode
	readonly feedbackId?: string
	readonly feedbackTone?: FeedbackTone
	readonly feedbackStale?: boolean
	readonly staleFeedback?: 'keep' | 'hide'
	readonly warningFlashKey?: number
}

export function InputFrame({ children, sx, prefix, fullWidth = false, label, htmlFor, labelId, filled = false, disabled = false, showFocus = true, feedback, feedbackId, feedbackTone, feedbackStale = false, staleFeedback = 'keep', warningFlashKey }: InputFrameProps) {
	// Existence of properties.
	const hasPrefix = prefix != null && typeof prefix !== 'boolean' && prefix !== ''
	const hasLabel = label != null && label !== ''

	// Warning flashes.
	const [completedWarningFlashKey, setCompletedWarningFlashKey] = useState<number>()
	const activeWarningFlashKey = warningFlashKey === completedWarningFlashKey ? undefined : warningFlashKey

	// Feedback.
	const showFeedback = !feedbackStale || staleFeedback === 'keep'
	const hasFeedback = showFeedback && feedback != null && feedback !== false && feedback !== ''
	const feedbackColor = feedbackTone && !feedbackStale ? `${feedbackTone}.main` : 'text.secondary'
	const feedbackOpacity = feedbackStale ? 0.3 : 1

	// Render the input frame.
	return <Box sx={[
		{
			display: 'inline-flex', flexDirection: 'column', minWidth: 0, maxWidth: '100%',
			boxSizing: 'border-box', width: fullWidth ? '100%' : { xs: '100%', sm: '300px' }, verticalAlign: 'middle', my: 0.5,
		},
		hasPrefix && { display: 'inline-grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: 1 },
		...(Array.isArray(sx) ? sx : [sx ?? {}]),
	]}>
		{hasPrefix && <Box sx={theme => {
			const labelSpace = theme.spacing(hasLabel ? labelOverhang : 0)
			return { gridColumn: 1, gridRow: 1, alignSelf: 'center', position: 'relative', top: `calc(1px + ${labelSpace} / 2)`, userSelect: 'none' }
		}}>{prefix}</Box>}
		<Box sx={createInputFrameFieldStyles({ hasPrefix, hasLabel, hasLabelTarget: htmlFor !== undefined, filled, disabled, showFocus, feedbackColor, warningFlashKey: activeWarningFlashKey })}
			onAnimationEnd={event => {
				if (event.target === event.currentTarget && activeWarningFlashKey !== undefined) setCompletedWarningFlashKey(activeWarningFlashKey)
			}}>
			{hasLabel && <InputFrameLabel htmlFor={htmlFor} labelId={labelId}>{label}</InputFrameLabel>}
			<InputFrameEditor filled={filled} disabled={disabled} feedbackTone={showFeedback ? feedbackTone : undefined}
				feedbackColor={disabled ? 'action.disabled' : feedbackColor} feedbackOpacity={feedbackOpacity} warningFlashKey={activeWarningFlashKey}>
				{children}
			</InputFrameEditor>
		</Box>
		{hasFeedback && <InputFrameFeedback id={feedbackId} stale={feedbackStale} hasPrefix={hasPrefix}
			color={disabled ? 'text.disabled' : feedbackColor} opacity={feedbackOpacity}>
			{feedback}
		</InputFrameFeedback>}
	</Box>
}
