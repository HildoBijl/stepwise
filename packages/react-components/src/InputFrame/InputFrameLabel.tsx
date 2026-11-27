import type { ReactNode, Ref } from 'react'
import { Box } from '@mui/material'

import { labelClass, labelSlotClass, labelTrackClass } from './styles.ts'

type InputFrameLabelProps = {
	children: ReactNode
	htmlFor?: string
	labelId?: string
	labelRef: Ref<HTMLSpanElement>
}

export function InputFrameLabel({ children, htmlFor, labelId, labelRef }: InputFrameLabelProps) {
	const text = <span ref={labelRef} style={{ display: 'block' }}>{children}</span>
	return <Box className={labelSlotClass}>
		<Box className={labelTrackClass}>
			{htmlFor !== undefined
				? <label className={labelClass} id={labelId} htmlFor={htmlFor}>{text}</label>
				: <span className={labelClass} id={labelId}>{text}</span>}
		</Box>
	</Box>
}
