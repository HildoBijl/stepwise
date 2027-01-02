import { type ReactNode, useRef } from 'react'
import { Box, Tooltip } from '@mui/material'

import { useElementMeasurement } from '@step-wise/react-utils'

import { labelClass, labelSlotClass, labelTrackClass } from './styles.ts'

type InputFrameLabelProps = {
	children: ReactNode
	htmlFor?: string
	labelId?: string
}

export function InputFrameLabel({ children, htmlFor, labelId }: InputFrameLabelProps) {
	const textRef = useRef<HTMLSpanElement>(null)
	const truncated = useElementMeasurement(textRef, element => element.scrollWidth > element.clientWidth) ?? false
	const text = <span ref={textRef} style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{children}</span>
	const labelProps = { className: labelClass, id: labelId, 'data-truncated': truncated || undefined }
	return <Box className={labelSlotClass}>
		<Box className={labelTrackClass}>
			<Tooltip title={truncated ? children : ''} describeChild disableInteractive>
				{htmlFor !== undefined
					? <label {...labelProps} htmlFor={htmlFor}>{text}</label>
					: <span {...labelProps}>{text}</span>}
			</Tooltip>
		</Box>
	</Box>
}
