import { FormControl, MenuItem, Select } from '@mui/material'

import { getTryStepLabel, messages, useExampleStepLabel } from '../presentation/index.ts'

// Select drop-down allowing users to select their step in example exercises.
export function ExampleStepSelect({ step, count, pending, select }: { step: number, count: number, pending: boolean, select: (step: number) => void }) {
	const label = useExampleStepLabel()
	return <FormControl size="small" sx={{ minWidth: '12rem' }}>
		<Select inputProps={{ 'aria-label': label }} value={step} disabled={pending} onChange={event => select(Number(event.target.value))}
			sx={{ color: 'info.contrastText', backgroundColor: 'info.main', fontWeight: 'bold', '& svg': { color: 'inherit' } }}>
			<MenuItem value={0}>{messages.tryMain}</MenuItem>
			{Array.from({ length: count }, (_, index) => <MenuItem key={index} value={index + 1}>{getTryStepLabel(index + 1)}</MenuItem>)}
		</Select>
	</FormControl>
}
