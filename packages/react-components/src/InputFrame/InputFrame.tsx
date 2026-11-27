import { type ReactNode, useRef } from 'react'
import { type SxProps, type Theme, Box } from '@mui/material'

import { useElementMeasurement } from '@step-wise/react-utils'

import { type FeedbackTone, FeedbackIcon } from './FeedbackIcon.tsx'

export interface InputFrameProps {
	readonly children: ReactNode
	readonly prefix?: ReactNode
	readonly fullWidth?: boolean
	readonly label?: ReactNode
	readonly htmlFor?: string
	readonly labelId?: string
	readonly filled?: boolean
	readonly disabled?: boolean
	readonly feedback?: ReactNode
	readonly feedbackId?: string
	readonly feedbackTone?: FeedbackTone
	readonly feedbackStale?: boolean
	readonly staleFeedback?: 'keep' | 'hide'
	readonly sx?: SxProps<Theme>
}

export function InputFrame({
	children, prefix, fullWidth = false, label, htmlFor, labelId, filled = false, disabled = false,
	feedback, feedbackId, feedbackTone, feedbackStale = false, staleFeedback = 'keep', sx,
}: InputFrameProps) {
	const hasPrefix = prefix != null && typeof prefix !== 'boolean' && prefix !== ''
	const hasLabel = label != null && label !== ''
	const showFeedback = !feedbackStale || staleFeedback === 'keep'
	const hasFeedback = showFeedback && feedback != null && feedback !== false && feedback !== ''
	const feedbackColor = feedbackTone && !feedbackStale ? `${feedbackTone}.main` : 'text.secondary'
	const feedbackOpacity = feedbackStale ? 0.3 : 1
	const labelRef = useRef<HTMLSpanElement>(null)
	const wrappedLabelHeight = useElementMeasurement(labelRef, measureWrappedLabelHeight) ?? 0
	const labelWraps = wrappedLabelHeight > 0
	const inlineLabel = hasLabel && !labelWraps
	const labelOverhang = 0.75
	const wrappedLabelGap = 0.5
	const labelSlotClass = 'InputFrame-labelSlot'
	const labelTrackClass = 'InputFrame-labelTrack'
	const labelClass = 'InputFrame-label'
	const outlineClass = 'InputFrame-outline'
	const floatingLabel = {
		top: 0,
		transform: 'translateY(-50%) scale(0.75)',
		color: disabled ? 'text.disabled' : feedbackColor,
		opacity: 1,
	}

	return <Box sx={[
		{
			display: 'inline-flex', flexDirection: 'column', minWidth: 0, maxWidth: '100%',
			boxSizing: 'border-box', width: fullWidth ? '100%' : { xs: '100%', sm: '300px' }, verticalAlign: 'middle',
		},
		hasPrefix && { display: 'inline-grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: 1 },
		...(Array.isArray(sx) ? sx : [sx ?? {}]),
	]}>
		{hasPrefix && <Box sx={theme => {
			// The grid row also includes the label's space above the border. Center the prefix on the editor alone.
			const labelSpace = labelWraps ? `(${wrappedLabelHeight}px + ${theme.spacing(wrappedLabelGap)})` : theme.spacing(inlineLabel ? labelOverhang : 0)
			return { gridColumn: 1, gridRow: 1, alignSelf: 'center', position: 'relative', top: `calc(1px + ${labelSpace} / 2)` }
		}}>{prefix}</Box>}
		<Box sx={theme => {
			const motion = { duration: 200, easing: theme.transitions.easing.easeInOut }
			const surface = disabled ? theme.palette.action.disabledBackground : theme.palette.background.paper
			const outlineColor = disabled ? 'action.disabled' : feedbackColor
			return {
				...(hasPrefix && { gridColumn: 2, gridRow: 1 }),
				minWidth: 0,
				pt: inlineLabel ? labelOverhang : 0,
				position: 'relative',
				[`& .${labelSlotClass}`]: {
					// Use the same width constraint in both positions so the wrap measurement stays stable.
					position: inlineLabel ? 'absolute' : 'relative',
					inset: inlineLabel ? `${theme.spacing(labelOverhang)} 0 0` : undefined,
					contain: 'inline-size',
					pointerEvents: 'none',
					zIndex: 1,
				},
				[`& .${labelTrackClass}`]: {
					position: 'relative',
					width: 'max-content',
					maxWidth: `calc(100% - ${theme.spacing(3)})`,
					marginInlineStart: theme.spacing(1.5),
					height: inlineLabel ? '100%' : undefined,
					pb: labelWraps ? wrappedLabelGap : 0,
					...(inlineLabel && {
						// Match the label width and cover the glow above the border before blending into the field.
						'&::before': {
							content: '""',
							position: 'absolute',
							insetInlineStart: '-3px',
							insetInlineEnd: '-5px',
							top: '-6px',
							height: '9px',
							background: `linear-gradient(var(--InputFrame-surround, ${theme.palette.background.default}) 5px, ${surface})`,
							transformOrigin: theme.direction === 'rtl' ? 'right center' : 'left center',
							transform: filled ? 'scaleX(0.75)' : 'scaleX(0)',
							transition: theme.transitions.create('transform', motion),
						},
					}),
				},
				[`& .${labelClass}`]: {
					display: 'block',
					position: 'relative',
					top: inlineLabel ? '50%' : undefined,
					transform: inlineLabel ? 'translateY(-50%) scale(1)' : undefined,
					transformOrigin: theme.direction === 'rtl' ? 'right center' : 'left center',
					fontSize: theme.typography.body1.fontSize,
					lineHeight: '1.25rem',
					overflowWrap: 'anywhere',
					color: disabled ? 'text.disabled' : inlineLabel ? 'text.primary' : 'text.secondary',
					opacity: inlineLabel ? 0.3 : 1,
					pointerEvents: htmlFor !== undefined && !disabled ? 'auto' : 'none',
					cursor: htmlFor !== undefined && !disabled ? 'text' : undefined,
					transition: theme.transitions.create(['top', 'transform', 'color', 'opacity'], motion),
					...(inlineLabel && filled && floatingLabel),
				},
				[`& .${outlineClass}`]: {
					position: 'absolute',
					inset: 0,
					pointerEvents: 'none',
					border: '1px solid',
					borderRadius: 'inherit',
					borderColor: outlineColor,
					color: outlineColor,
					boxShadow: '0 0 0 currentColor',
					transition: theme.transitions.create(['border-color', 'color', 'box-shadow'], motion),
				},
				'&:focus-within': {
					...(!disabled && { [`& .${outlineClass}`]: { boxShadow: '0 0 0.25em currentColor' } }),
					...(inlineLabel && {
						[`& .${labelClass}`]: floatingLabel,
						[`& .${labelTrackClass}::before`]: { transform: 'scaleX(0.75)' },
					}),
				},
				'& :is(input, textarea)::placeholder': {
					color: disabled ? 'text.disabled' : 'text.primary',
					opacity: 0.3,
					...(inlineLabel && !filled && { transition: theme.transitions.create('opacity', motion) }),
				},
				...(inlineLabel && !filled && {
					'&:not(:focus-within) :is(input, textarea)::placeholder': { opacity: 0 },
				}),
				'@media (prefers-reduced-motion: reduce)': {
					[`& .${labelClass}, & .${labelTrackClass}::before, & .${outlineClass}`]: { transition: 'none' },
					'& :is(input, textarea)::placeholder': { transition: 'none' },
				},
			}
		}}>
			{hasLabel && <Box className={labelSlotClass}>
				<Box className={labelTrackClass}>
					{htmlFor !== undefined
						? <label className={labelClass} id={labelId} htmlFor={htmlFor}><span ref={labelRef} style={{ display: 'block' }}>{label}</span></label>
						: <span className={labelClass} id={labelId}><span ref={labelRef} style={{ display: 'block' }}>{label}</span></span>}
				</Box>
			</Box>}
			<Box className="InputFrame-editor" sx={{
				display: 'flex', alignItems: 'center', position: 'relative', minWidth: 0, minHeight: '2.8rem',
				boxSizing: 'border-box', px: 1.5, py: 0.75, borderRadius: 1, gap: 0.75,
				backgroundColor: disabled ? 'action.disabledBackground' : 'background.paper',
				color: disabled ? 'text.disabled' : 'text.primary',
			}}>
				<span className={outlineClass} aria-hidden="true" />
				<Box sx={{ display: 'flex', alignItems: 'center', flex: '1 1 0', minWidth: 0, position: 'relative', top: filled ? '1px' : 0 }}>{children}</Box>
				{showFeedback && feedbackTone && <FeedbackIcon tone={feedbackTone} color={disabled ? 'action.disabled' : feedbackColor} opacity={feedbackOpacity} />}
			</Box>
		</Box>
		{hasFeedback && <Box id={feedbackId} aria-hidden={feedbackStale || undefined} sx={{
			...(hasPrefix && { gridColumn: 2 }),
			fontSize: '0.75em', lineHeight: 1.2, letterSpacing: '0.03em', padding: '0.1em 0.6em 0',
			color: disabled ? 'text.disabled' : feedbackColor,
			opacity: feedbackOpacity,
		}}>
			{feedback}
		</Box>}
	</Box>
}

function measureWrappedLabelHeight(element: HTMLSpanElement): number {
	const lineHeight = Number.parseFloat(getComputedStyle(element.parentElement!).lineHeight)
	return element.offsetHeight > lineHeight + 1 ? element.offsetHeight : 0
}
