import { type Equation, type EquationEqualityOptionsInput, type EquationSideName, type ExpressionComparison, asEquationEqualityOptions, equationComparisons, equationSideNames, expressionComparisons, getEquationPreprocessor, getOtherEquationSide } from '@step-wise/cas'
import type { GradingNote } from '@step-wise/input-exercises'

// Diagnostic that uses equation equality options to provide better feedback.
export function diagnoseEquationComparison(answer: Equation, expected: Equation, options: EquationEqualityOptionsInput): GradingNote<'oneSideCorrect' | 'sidesSwitched' | 'oneSideSwitched' | 'equivalentEquation' | 'nonEquivalentEquation'> {
	// Process the comparison options and prepare reference solutions.
	const settings = asEquationEqualityOptions(options)
	const preprocess = getEquationPreprocessor(settings)
	const reference = preprocess(expected)
	const defaultCompare: ExpressionComparison = (a, b) => a.equalStructure(b, { allowOrderChanges: settings.allowOrderChanges })
	const comparisonPerSide = {
		left: settings.compareLeft ?? settings.compareSide ?? defaultCompare,
		right: settings.compareRight ?? settings.compareSide ?? defaultCompare,
	}
	const orientations = settings.allowNegatingBothSides ? [answer, answer.negate()] : [answer]
	const matchingSides = (input: Equation) => {
		const processed = preprocess(input)
		return equationSideNames.filter(side => comparisonPerSide[side](processed[side], reference[side]))
	}

	// Check for a disallowed side switch.
	if (!settings.allowSideSwitch && orientations.some(input => matchingSides(input.switchSides()).length === 2)) return { code: 'sidesSwitched' }

	// Run diagnostics for without or with sides switched. (Start with "without sides switched".)
	for (const switched of [false, true]) {
		for (const input of orientations) {
			// If no side matches, there's no feedback to give yet. Nothing we can know.
			const oriented = switched ? input.switchSides() : input
			const matches = matchingSides(oriented)
			if (matches.length !== 1) continue

			// Determine which side was correct, and note whether or not it was switched.
			const expectedSide = matches[0]
			const side: EquationSideName = switched ? getOtherEquationSide(expectedSide) : expectedSide
			const incorrectSideEquivalent = expressionComparisons.areEquivalent(oriented[getOtherEquationSide(expectedSide)], expected[getOtherEquationSide(expectedSide)])
			return { code: switched && !settings.allowSideSwitch ? 'oneSideSwitched' : 'oneSideCorrect', data: { side, expectedSide, incorrectSideEquivalent } }
		}
	}

	// No matching sides found. Just check if the equation is equivalent.
	return { code: equationComparisons.areEquivalent(answer, expected) ? 'equivalentEquation' : 'nonEquivalentEquation' }
}
