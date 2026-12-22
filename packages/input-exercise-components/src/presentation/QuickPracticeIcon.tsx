import { type SvgIconProps, SvgIcon } from '@mui/material'

export function QuickPracticeIcon(props: Omit<SvgIconProps, 'children'>) {
	return <SvgIcon {...props}>
		<path d="M5 17.25V21h3.75l11-11L16 6.25zM22.75 7c.4-.4.4-1 0-1.4l-2.35-2.35c-.4-.4-1-.4-1.4 0l-2 2L20.75 9z" />
		<path d="M9 4h6M4 7h8M5 10h4M1 13h5" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
	</SvgIcon>
}
