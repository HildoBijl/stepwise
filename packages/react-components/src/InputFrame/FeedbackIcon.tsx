import { SvgIcon } from '@mui/material'

const circle = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z'
const symbols = {
	success: `${circle}M6.8 12.2l1.4-1.4 2.3 2.3 5.3-5.3 1.4 1.4-6.7 6.7Z`,
	error: `${circle}M8 9.4l1.4-1.4 2.6 2.6L14.6 8 16 9.4 13.4 12l2.6 2.6-1.4 1.4-2.6-2.6L9.4 16 8 14.6l2.6-2.6Z`,
	warning: 'M12 2.5 1 21.5h22ZM11 9h2v5.5h-2Zm0 7.5h2v2h-2Z',
	info: `${circle}M11 7h2v2h-2Zm0 4h2v6h-2Z`,
}

export type FeedbackTone = keyof typeof symbols

export function FeedbackIcon({ tone, disabled }: { tone: FeedbackTone, disabled: boolean }) {
	return <SvgIcon sx={{ color: disabled ? 'action.disabled' : `${tone}.main`, flexShrink: 0, fontSize: '1.4rem' }}>
		<path d={symbols[tone]} fillRule="evenodd" />
	</SvgIcon>
}
