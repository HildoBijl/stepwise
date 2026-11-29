import { Box } from '@mui/material'

export function MultiplicationDot() {
	return <Box component="span" sx={{ position: 'relative', top: 'calc(0.22em - 1px)', fontSize: '1.75em', lineHeight: 0 }}>·</Box>
}
