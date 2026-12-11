import { createContext, useContext } from 'react'

import type { DrawingInputContextValue } from './types.ts'

export const DrawingInputContext = createContext<DrawingInputContextValue | undefined>(undefined)

export function useDrawingInput(): DrawingInputContextValue {
	const input = useContext(DrawingInputContext)
	if (!input) throw new Error('useDrawingInput must be used inside a DrawingInput.')
	return input
}
