import type { DrawingClipboardOptions } from '@step-wise/drawing-inputs'
import { type Load, isMoment } from '@step-wise/engineering-mechanics'
import { FreeBodyDiagramType, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

// Create a DrawingInput clipboard handler object for the free body diagram input.
export function createLoadClipboard(allowMoments: boolean): DrawingClipboardOptions<Load[]> {
	return {
		copy(loads, selection) {
			const selectedLoads = loads.filter((_, index) => selection.has(index))
			if (!selectedLoads.length) return undefined
			return JSON.stringify(freeBodyDiagramInputValueAdapter.toInputValue(selectedLoads).value)
		},
		paste(loads, text) {
			let pasted: Load[]
			try {
				const value: unknown = JSON.parse(text)
				const input = { type: FreeBodyDiagramType, value }
				if (!freeBodyDiagramInputValueAdapter.isInputValue(input)) return undefined
				pasted = freeBodyDiagramInputValueAdapter.interpret(input)
			} catch {
				return undefined
			}
			if (!pasted.length || (!allowMoments && pasted.some(isMoment))) return undefined
			return { inputState: [...loads, ...pasted], selection: pasted.map((_, index) => loads.length + index) }
		},
	}
}
