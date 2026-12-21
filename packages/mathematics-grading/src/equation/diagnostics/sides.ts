import { type Equation, type EquationSideName, equationSideNames, expressionComparisons, getOtherEquationSide } from '@step-wise/cas'

const { areEquivalent } = expressionComparisons

export type EquationSideDiagnosticCode = 'oneSideCorrect' | 'sidesSwitched' | 'oneSideSwitched' | 'incorrectEquationSide'

type SideMatchNote = { code: 'oneSideCorrect' | 'oneSideSwitched', data: { side: EquationSideName, expectedSide: EquationSideName } } | { code: 'sidesSwitched' }

// See if the sides of an equation match up to what they are expected to be.
export function diagnoseEquationSides(answer: Equation, expected: Equation, allowSideSwitch = true): SideMatchNote | undefined {
	// If both sides are equivalent, all is in order.
	const direct = equationSideNames.filter(side => areEquivalent(answer[side], expected[side]))
	if (direct.length === 2) return

	// Check if the two sides were switched.
	const switched = equationSideNames.filter(side => areEquivalent(answer[side], expected[getOtherEquationSide(side)]))
	if (switched.length === 2) return allowSideSwitch ? undefined : { code: 'sidesSwitched' }

	// Check if only one side is correct.
	if (direct.length === 1) return { code: 'oneSideCorrect', data: { side: direct[0], expectedSide: direct[0] } }

	// Check if one side is correct but on the wrong side.
	if (switched.length === 1) return { code: allowSideSwitch ? 'oneSideCorrect' : 'oneSideSwitched', data: { side: switched[0], expectedSide: getOtherEquationSide(switched[0]) } }
}

// Check if there is a side that's not anywhere in the expected answer.
export function diagnoseIncorrectEquationSide(answer: Equation, expected: Equation) {
	const side = equationSideNames.find(side => !expressionComparisons.areEquivalent(answer[side], expected[side]) && !expressionComparisons.areEquivalent(answer[side], expected[getOtherEquationSide(side)]))
	return side === undefined ? undefined : { code: 'incorrectEquationSide', data: { side } } as const
}
