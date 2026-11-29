import type { PropsWithChildren } from 'react'
import { Box } from '@mui/material'

export const keyboardKeySize = 44
const keyboardKeyGap = 8

type VirtualKeyboardGridProps = PropsWithChildren<{
	columns: number
	halfKeyColumns?: boolean
}>

// The grid in which the keyboard keys will be shown.
export function VirtualKeyboardGrid({ columns, halfKeyColumns = false, children }: VirtualKeyboardGridProps) {
	const columnWidth = halfKeyColumns ? (keyboardKeySize - keyboardKeyGap) / 2 : keyboardKeySize
	return <Box sx={{
		'--VirtualKeyboardKey-width': '100%',
		display: 'grid',
		gridTemplateColumns: `repeat(${columns}, ${columnWidth}px)`,
		gridAutoRows: `${keyboardKeySize}px`,
		gap: `${keyboardKeyGap}px`,
	}}>
		{children}
	</Box>
}
