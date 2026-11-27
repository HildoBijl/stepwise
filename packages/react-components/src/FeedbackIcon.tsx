import Cancel from '@mui/icons-material/Cancel'
import CheckCircle from '@mui/icons-material/CheckCircle'
import Info from '@mui/icons-material/Info'
import Warning from '@mui/icons-material/Warning'
import type { SvgIconProps } from '@mui/material'

const icons = {
	success: CheckCircle,
	error: Cancel,
	warning: Warning,
	info: Info,
}

export type FeedbackTone = keyof typeof icons
export type FeedbackIconProps = Omit<SvgIconProps, 'children'> & { tone: FeedbackTone }

export function FeedbackIcon({ tone, ...props }: FeedbackIconProps) {
	const Icon = icons[tone]
	return <Icon {...props} />
}
