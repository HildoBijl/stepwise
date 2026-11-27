import type { ReactNode } from 'react'
import { Box } from '@mui/material'

type InputFrameFeedbackProps = {
	children: ReactNode
	id?: string
	hasPrefix: boolean
	stale: boolean
	color: string
	opacity: number
}

export function InputFrameFeedback({ children, id, hasPrefix, stale, color, opacity }: InputFrameFeedbackProps) {
	return <Box id={id} aria-hidden={stale || undefined} sx={{
		...(hasPrefix && { gridColumn: 2 }),
		fontSize: '0.75em', lineHeight: 1.2, letterSpacing: '0.03em', padding: '0.1em 0.6em 0',
		color,
		opacity,
	}}>
		{children}
	</Box>
}
