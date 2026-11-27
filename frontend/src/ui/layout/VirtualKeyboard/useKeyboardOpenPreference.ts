import { useMediaQuery } from '@mui/material'

import { useLocalStorageState } from '@step-wise/react-utils'

// The persisted state value/setter for opening/closing the keyboard.
export function useKeyboardOpenPreference() {
	const narrowScreen = useMediaQuery('(max-width:800px)')
	const [open, setOpen] = useLocalStorageState<boolean>('keyboardStatus')
	return [typeof open === 'boolean' ? open : narrowScreen, setOpen] as const
}
