import type { SxProps, Theme } from '@mui/material'

export const labelOverhang = 0.75
export const wrappedLabelGap = 0.5

export const labelSlotClass = 'InputFrame-labelSlot'
export const labelTrackClass = 'InputFrame-labelTrack'
export const labelClass = 'InputFrame-label'
export const outlineClass = 'InputFrame-outline'

type InputFrameFieldStyleOptions = {
	hasPrefix: boolean
	inlineLabel: boolean
	labelWraps: boolean
	hasLabelTarget: boolean
	filled: boolean
	disabled: boolean
	feedbackColor: string
}

export function createInputFrameFieldStyles({ hasPrefix, inlineLabel, labelWraps, hasLabelTarget, filled, disabled, feedbackColor }: InputFrameFieldStyleOptions): SxProps<Theme> {
	const floatingLabel = {
		top: 0,
		transform: 'translateY(-50%) scale(0.75)',
		color: disabled ? 'text.disabled' : feedbackColor,
		opacity: 1,
	}

	return theme => {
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
				pointerEvents: hasLabelTarget && !disabled ? 'auto' : 'none',
				cursor: hasLabelTarget && !disabled ? 'text' : undefined,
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
	}
}
