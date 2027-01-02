import type { SxProps, Theme } from '@mui/material'

export const labelOverhang = 0.75
const floatingLabelScale = 0.75

export const labelSlotClass = 'InputFrame-labelSlot'
export const labelTrackClass = 'InputFrame-labelTrack'
export const labelClass = 'InputFrame-label'
export const outlineClass = 'InputFrame-outline'

export const warningFlashDuration = '1500ms ease-in-out'
export const warningFlashPeak = '10%'
export const warningFlashReducedMotion = '500ms steps(1, end)'

type InputFrameFieldStyleOptions = {
	hasPrefix: boolean
	hasLabel: boolean
	hasLabelTarget: boolean
	filled: boolean
	disabled: boolean
	showFocus: boolean
	feedbackColor: string
	warningFlashKey?: number
}

export function createInputFrameFieldStyles({ hasPrefix, hasLabel, hasLabelTarget, filled, disabled, showFocus, feedbackColor, warningFlashKey }: InputFrameFieldStyleOptions): SxProps<Theme> {
	const flashName = !disabled && warningFlashKey !== undefined ? `InputFrame-warningColor-${warningFlashKey % 2}` : undefined
	const floatingLabel = {
		top: 0,
		transform: `translateY(-50%) scale(${floatingLabelScale})`,
		color: disabled ? 'text.disabled' : flashName ? 'inherit' : feedbackColor,
		opacity: 1,
		'&[data-truncated]': { pointerEvents: 'auto' },
	}

	return theme => {
		const motion = { duration: 200, easing: theme.transitions.easing.easeInOut }
		const surface = disabled ? theme.palette.action.disabledBackground : theme.palette.background.paper
		const outlineColor = disabled ? 'action.disabled' : feedbackColor
		const labelWidth = `100% - ${theme.spacing(3)}`
		// The floating label is scaled, so it can accommodate more characters within the same physical width.
		const floatingLabelWidth = `calc((${labelWidth}) / ${floatingLabelScale})`
		return {
			...(hasPrefix && { gridColumn: 2, gridRow: 1 }),
			minWidth: 0,
			pt: hasLabel ? labelOverhang : 0,
			position: 'relative',
			...(flashName && {
				color: outlineColor,
				animation: `${flashName} ${warningFlashDuration}`,
				[`@keyframes ${flashName}`]: {
					[warningFlashPeak]: { color: theme.palette.warning.main },
				},
				[`@keyframes ${flashName}-reduced`]: {
					from: { color: theme.palette.warning.main },
				},
			}),
			[`& .${labelSlotClass}`]: {
				position: 'absolute',
				inset: `${theme.spacing(labelOverhang)} 0 0`,
				contain: 'inline-size',
				// Clip the wider unscaled track horizontally while allowing the floating label above the border.
				overflowX: 'clip', overflowY: 'visible',
				pointerEvents: 'none',
				zIndex: 1,
			},
			[`& .${labelTrackClass}`]: {
				position: 'relative',
				width: 'max-content',
				maxWidth: filled ? floatingLabelWidth : `calc(${labelWidth})`,
				marginInlineStart: theme.spacing(1.5),
				height: '100%',
				transition: theme.transitions.create('max-width', motion),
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
					transform: filled ? `scaleX(${floatingLabelScale})` : 'scaleX(0)',
					transition: theme.transitions.create('transform', motion),
				},
			},
			[`& .${labelClass}`]: {
				display: 'block',
				position: 'relative',
				top: '50%',
				transform: 'translateY(-50%) scale(1)',
				transformOrigin: theme.direction === 'rtl' ? 'right center' : 'left center',
				fontSize: theme.typography.body1.fontSize,
				lineHeight: '1.25rem',
				color: disabled ? 'text.disabled' : 'text.primary',
				opacity: 0.3,
				pointerEvents: hasLabelTarget && !disabled ? 'auto' : 'none',
				cursor: hasLabelTarget && !disabled ? 'text' : undefined,
				userSelect: 'none',
				transition: theme.transitions.create(flashName ? ['top', 'transform', 'opacity'] : ['top', 'transform', 'color', 'opacity'], motion),
				...(filled && floatingLabel),
			},
			[`& .${outlineClass}`]: {
				position: 'absolute',
				inset: 0,
				pointerEvents: 'none',
				border: '1px solid',
				borderRadius: 'inherit',
				borderColor: flashName ? 'currentColor' : outlineColor,
				color: flashName ? 'inherit' : outlineColor,
				boxShadow: '0 0 0 currentColor',
				transition: theme.transitions.create(flashName ? 'box-shadow' : ['border-color', 'color', 'box-shadow'], motion),
			},
			...(showFocus && { '&:focus-within': {
				...(!disabled && { [`& .${outlineClass}`]: { boxShadow: '0 0 0.25em currentColor' } }),
				...(hasLabel && {
					[`& .${labelClass}`]: floatingLabel,
					[`& .${labelTrackClass}`]: { maxWidth: floatingLabelWidth, '&::before': { transform: `scaleX(${floatingLabelScale})` } },
				}),
			} }),
			'& :is(input, textarea)::placeholder': {
				color: disabled ? 'text.disabled' : 'text.primary',
				opacity: 0.3,
				userSelect: 'none',
				...(hasLabel && !filled && { transition: theme.transitions.create('opacity', motion) }),
			},
			...(hasLabel && !filled && {
				'&:not(:focus-within) :is(input, textarea)::placeholder': { opacity: 0 },
			}),
			'@media (prefers-reduced-motion: reduce)': {
				...(flashName && { animation: `${flashName}-reduced ${warningFlashReducedMotion}` }),
				[`& .${labelClass}, & .${labelTrackClass}, & .${labelTrackClass}::before, & .${outlineClass}`]: { transition: 'none' },
				'& :is(input, textarea)::placeholder': { transition: 'none' },
			},
		}
	}
}
