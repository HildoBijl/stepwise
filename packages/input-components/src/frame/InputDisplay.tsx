import type { ComponentPropsWithoutRef } from 'react'
import { type SxProps, type Theme, Box } from '@mui/material'

type InputDisplayProps = Pick<ComponentPropsWithoutRef<'span'>, 'children' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'style'> & {
	sx?: SxProps<Theme>
}

export function InputDisplay({ sx, ...props }: InputDisplayProps) {
	return <Box component="span" role="group" {...props} sx={[{
		display: 'block',
		width: '100%',
		minWidth: 0,
		overflowWrap: 'anywhere'
	},
	...(Array.isArray(sx) ? sx : [sx ?? {}]),
	]} />
}
