import { useId, useState } from 'react'
import { Button, Menu, MenuItem } from '@mui/material'
import { ArrowDropDown } from '@mui/icons-material'

import { getTryStepLabel, messages, useExampleStepLabel } from '../presentation/index.ts'

// Select a step in an example exercise through a button menu.
export function ExampleStepSelect({ step, count, pending, select }: { step: number, count: number, pending: boolean, select: (step: number) => void }) {
	const label = useExampleStepLabel()
	const id = useId()
	const buttonId = `${id}-button`
	const menuId = `${id}-menu`
	const valueId = `${id}-value`
	const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
	const open = Boolean(anchor)
	const stepLabel = (index: number) => index === 0 ? messages.tryMain : getTryStepLabel(index)
	return <>
		<Button id={buttonId} type="button" variant="contained" color="info" disableElevation endIcon={<ArrowDropDown />}
			aria-label={label} aria-describedby={valueId} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
			disabled={pending} onClick={event => setAnchor(event.currentTarget)} onKeyDown={event => {
				if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
				event.preventDefault()
				setAnchor(event.currentTarget)
			}}>
			<span id={valueId}>{stepLabel(step)}</span>
		</Button>
		<Menu anchorEl={anchor} open={open} onClose={() => setAnchor(null)}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			slotProps={{ list: { id: menuId, 'aria-labelledby': buttonId }, paper: { sx: { minWidth: anchor?.offsetWidth } } }}>
			{Array.from({ length: count + 1 }, (_, index) => <MenuItem key={index} role="menuitemradio" aria-checked={step === index} selected={step === index} onClick={() => {
				setAnchor(null)
				if (index !== step) select(index)
			}}>{stepLabel(index)}</MenuItem>)}
		</Menu>
	</>
}
