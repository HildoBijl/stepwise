import type { ReactNode } from 'react'
import { type SxProps, type Theme, Box } from '@mui/material'

export interface InputFrameProps {
	readonly children: ReactNode
	readonly label?: ReactNode
	readonly htmlFor?: string
	readonly labelId?: string
	readonly filled?: boolean
	readonly disabled?: boolean
	readonly invalid?: boolean
	readonly feedback?: ReactNode
	readonly feedbackId?: string
	readonly feedbackTone?: 'success' | 'info' | 'warning' | 'error'
	readonly sx?: SxProps<Theme>
}

export function InputFrame({
	children, label, htmlFor, labelId, filled = false, disabled = false, invalid = false,
	feedback, feedbackId, feedbackTone, sx,
}: InputFrameProps) {
	const hasLabel = label != null && label !== ''
	const hasFeedback = feedback != null && feedback !== false && feedback !== ''
	const tone = invalid ? 'error' : feedbackTone
	const toneColor = tone && `${tone}.main`
	const labelClass = 'InputFrame-label'
	const outlineClass = 'InputFrame-outline'
	const floatingLabel = { position: 'static', transform: 'none', px: 0.5, fontSize: 'inherit' }

	return <Box sx={[
		{ display: 'inline-flex', flexDirection: 'column', gap: 0.5, minWidth: 0, maxWidth: '100%', verticalAlign: 'middle', pt: hasLabel ? 0.75 : 0 },
		...(Array.isArray(sx) ? sx : [sx ?? {}]),
	]}>
		<Box sx={theme => ({
			display: 'flex',
			alignItems: 'center',
			position: 'relative',
			minWidth: 0,
			minHeight: '2.5rem',
			boxSizing: 'border-box',
			px: 1.5,
			py: 0.75,
			borderRadius: 1,
			backgroundColor: disabled ? 'action.disabledBackground' : 'background.paper',
			color: disabled ? 'text.disabled' : 'text.primary',
			[`& > .${outlineClass}`]: {
				position: 'absolute',
				inset: hasLabel ? '-0.375rem 0 0' : 0,
				m: 0,
				px: 1,
				py: 0,
				minInlineSize: 0,
				pointerEvents: 'none',
				border: '1px solid',
				borderRadius: 'inherit',
				borderColor: disabled ? 'action.disabled' : toneColor ?? 'divider',
				transition: theme.transitions.create('border-color'),
				'& legend': { p: 0, maxWidth: '100%', height: '0.75rem', fontSize: '0.75rem', lineHeight: 1 },
				[`& .${labelClass}`]: {
					display: 'block',
					position: 'absolute',
					top: 'calc(50% + 0.1875rem)',
					insetInlineStart: theme.spacing(1.5),
					maxWidth: `calc(100% - ${theme.spacing(3)})`,
					overflow: 'hidden',
					textOverflow: 'ellipsis',
					whiteSpace: 'nowrap',
					transform: 'translateY(-50%)',
					fontSize: theme.typography.body1.fontSize,
					color: disabled ? 'text.disabled' : toneColor ?? 'text.secondary',
					pointerEvents: htmlFor !== undefined && !disabled ? 'auto' : 'none',
					...(filled && floatingLabel),
				},
			},
			'&:focus-within': {
				[`& > .${outlineClass}`]: {
					...(!disabled && { borderWidth: 2, borderColor: toneColor ?? 'primary.main' }),
					[`& .${labelClass}`]: { ...floatingLabel, ...(!disabled && { color: toneColor ?? 'primary.main' }) },
				},
			},
			...(hasLabel && !filled && { '&:not(:focus-within) input::placeholder, &:not(:focus-within) textarea::placeholder': { opacity: 0 } }),
		})}>
			<fieldset className={outlineClass} role="presentation">
				{hasLabel && <legend>
					{htmlFor !== undefined
						? <label className={labelClass} id={labelId} htmlFor={htmlFor}>{label}</label>
						: <span className={labelClass} id={labelId}>{label}</span>}
				</legend>}
			</fieldset>
			{children}
		</Box>
		{hasFeedback && <Box id={feedbackId} sx={{ typography: 'caption', px: 1.5, color: disabled ? 'text.disabled' : toneColor ?? 'text.secondary' }}>
			{feedback}
		</Box>}
	</Box>
}
