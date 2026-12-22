import { type ReactNode, useId } from 'react'
import { type Theme, Box, Checkbox, FormControlLabel, Radio, alpha } from '@mui/material'

import { FeedbackIcon } from '@step-wise/input-components'

import { useChoiceFeedbackLabel } from './messages.tsx'

export type ChoiceFeedback = { readonly correct: boolean, readonly message?: ReactNode }

type ChoiceOptionProps = {
	children: ReactNode
	name: string
	index: number
	multiple: boolean
	checked: boolean
	disabled: boolean
	readOnly: boolean
	displayOnly: boolean
	feedback?: ChoiceFeedback
	onChange: (checked: boolean) => void
}

// Render a single option for a MultipleChoice input field.
export function ChoiceOption({ children, name, index, multiple, checked, disabled, readOnly, displayOnly, feedback, onChange }: ChoiceOptionProps) {
	const messageId = useId()
	const inactive = disabled || readOnly
	const tone = feedback ? (feedback.correct ? 'success' : 'error') : 'info'
	const color = `${tone}.main`
	const choiceLabelId = displayOnly ? `${messageId}-label` : undefined
	const label = <>
		<Box component="span" id={choiceLabelId} sx={{ flex: 1, mx: 1 }}>{children}</Box>
		{feedback && <ChoiceFeedbackIcon correct={feedback.correct} />}
	</>
	const control = <ChoiceControl name={name} value={index} multiple={multiple} checked={checked} disabled={inactive} onChange={displayOnly ? undefined : onChange} labelId={choiceLabelId} descriptionId={feedback?.message ? messageId : undefined} color={color} keepColorWhenDisabled={readOnly && !disabled} />
	const rowStyles = (theme: Theme) => ({
		m: 0,
		p: '0.4rem',
		width: '100%',
		boxSizing: 'border-box',
		borderRadius: '0.5rem',
		boxShadow: 1,
		bgcolor: alpha(theme.palette[tone].main, checked && feedback ? 0.2 : 0.1),
		color: feedback ? color : 'inherit',
		cursor: inactive ? 'auto' : 'pointer',
		userSelect: displayOnly ? 'text' : 'none',
		transition: theme.transitions.create('background-color'),
		...(!inactive && { '&:hover': { bgcolor: alpha(theme.palette[tone].main, 0.2) } }),
		'&:has(:focus-visible)': { outline: '2px solid', outlineColor: color, outlineOffset: '2px' },
	})
	return <Box component="li">
		{displayOnly
			? <Box sx={[rowStyles, { display: 'flex', alignItems: 'center' }]}>{control}{label}</Box>
			: <FormControlLabel disableTypography label={label} control={control} sx={rowStyles} />}
		{feedback?.message && <ChoiceFeedbackMessage id={messageId} color={color}>{feedback.message}</ChoiceFeedbackMessage>}
	</Box>
}

type ChoiceControlProps = {
	name: string
	value: number
	multiple: boolean
	checked: boolean
	disabled: boolean
	descriptionId: string | undefined
	labelId?: string
	color: string
	keepColorWhenDisabled: boolean
	onChange?: (checked: boolean) => void
}

function ChoiceControl({ name, value, multiple, checked, disabled, labelId, descriptionId, color, keepColorWhenDisabled, onChange }: ChoiceControlProps) {
	const Control = multiple ? Checkbox : Radio
	return <Control
		name={name}
		value={value}
		checked={checked}
		disabled={disabled}
		onChange={onChange && (event => onChange(event.target.checked))}
		slotProps={{
			input: {
				'aria-labelledby': labelId,
				'aria-describedby': descriptionId,
				onClick: !multiple && checked && !disabled && onChange ? () => onChange(false) : undefined,
			},
		}}
		sx={{ color, '&.Mui-checked': { color }, ...(keepColorWhenDisabled && { '&.Mui-disabled': { color } }) }}
	/>
}

function ChoiceFeedbackMessage({ id, color, children }: { id: string, color: string, children: ReactNode }) {
	return <Box id={id} sx={theme => ({
		color,
		fontSize: '0.75em',
		letterSpacing: '0.03em',
		lineHeight: 1.2,
		padding: '0.3em 1.2em 0',
		transition: theme.transitions.create('color'),
	})}>{children}</Box>
}

function ChoiceFeedbackIcon({ correct }: { correct: boolean }) {
	const label = useChoiceFeedbackLabel(correct)
	return <FeedbackIcon tone={correct ? 'success' : 'error'} titleAccess={label} sx={{ flexShrink: 0, m: '0.4rem 0.6rem' }} />
}
