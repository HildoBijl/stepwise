import { type ReactNode, Fragment } from 'react'
import { Box } from '@mui/material'

type InputTableProps = {
	fields: readonly (readonly ReactNode[])[]
	rowHeads?: readonly ReactNode[]
	colHeads?: readonly ReactNode[]
	className?: string
}

export default function InputTable({ fields, rowHeads, colHeads, className }: InputTableProps) {
	const numCols = fields[0]?.length ?? 0

	// Define shared styling objects.
	const cellStyle = { placeSelf: 'start stretch', minWidth: 0 }
	const headStyle = { ...cellStyle, fontWeight: 'bold' }
	const rowHeadStyle = {
		...headStyle,
		whiteSpace: 'nowrap',
		ml: { xs: '0.3rem', sm: 0 },
		mt: { xs: '0.6rem', sm: '1.25rem' },
	}
	const colHeadStyle = {
		...headStyle,
		placeSelf: 'end stretch',
		ml: '0.3rem',
		display: { xs: 'none', sm: 'block' },
	}

	return <Box className={className} sx={{
		display: 'grid',
		gap: '0.2rem 0.8rem',
		margin: '1rem 0',
		mr: '0.2rem',
		ml: { xs: '0.2rem', sm: 0 },
		placeItems: 'center stretch',
		gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `${rowHeads ? 'auto ' : ''}repeat(${numCols}, minmax(0, 1fr))` },
	}}>
		{colHeads && rowHeads && <Box sx={{ ...rowHeadStyle, ...colHeadStyle }} />}
		{colHeads?.map((head, index) => <Box key={index} sx={colHeadStyle}>{head}</Box>)}
		{fields.map((row, rowIndex) => <Fragment key={rowIndex}>
			{rowHeads && <Box sx={rowHeadStyle}>{rowHeads[rowIndex]}</Box>}
			{row.map((field, colIndex) => <Box key={colIndex} sx={cellStyle}>{field}</Box>)}
		</Fragment>)}
	</Box>
}
