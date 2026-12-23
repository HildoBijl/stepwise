import type { PropsWithChildren } from 'react'
import { Box } from '@mui/material'

export function InputGroup({ children }: PropsWithChildren) {
	return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0, my: 2 }}>{children}</Box>
}
