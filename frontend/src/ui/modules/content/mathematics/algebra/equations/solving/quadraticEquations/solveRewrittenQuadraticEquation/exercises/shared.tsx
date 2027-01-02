import { expressionComparisons } from '@step-wise/cas'
import { M, BM } from '@step-wise/math-display'
import { Translation, Plural } from '@step-wise/i18n'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, FeedbackTranslation, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

import { CountAndRootsInput } from '../../answers'

const { areEqualExceptOrder } = expressionComparisons
// Definition.
const definition = exercises.mathematics.algebra.equations.solving.quadraticEquations.solveRewrittenQuadraticEquation.examples.twoFractions
type Solution = StepExerciseComponentData<typeof definition>['Solution']['solution']
type Content = { solution: Pick<Solution, 'x' | 'p' | 'q' | 'r' | 'solutionFull' | 'D' | 'numSolutions' | 'solutionHalfSimplified' | 'solution' | 'solutionsSplit' | 'solutions' | 'equationsSubstituted'> }

// Step 2.
export const solveStandardForm = {
	Problem({ solution: { x } }: Content) {
		return <>
			<Par><Translation>For the equation in standard form, find all possible solutions for <M>{x}</M> and simplify them as much as possible. (This includes pulling factors out of roots and canceling factors within fractions.)</Translation></Par>
			<StepInputArea><CountAndRootsInput x={x} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, p, q, r, solutionFull, D, numSolutions, solutionHalfSimplified, solution, solutionsSplit, solutions, equationsSubstituted } }: Content) {
		const [firstSplit = solution, secondSplit = firstSplit] = solutionsSplit
		const [first = solution, second = first] = solutions
		const [firstEquation, secondEquation = firstEquation] = equationsSubstituted
		return <Translation>
			<Par>The plan is to apply the quadratic formula. By comparing our simplified equation with the default quadratic equation <M>ax^2 + bx + c = 0</M>, we can see that <M>a = {p}</M>, <M>b = {q}</M> and <M>c = {r}</M>. Substituting this into the quadratic formula gives us <BM>{solutionFull}.</BM> The discriminant here (the value within the square root) is equal to <M>{D}</M>.
				<Plural value={numSolutions}>
					<Plural.Exact value={0}> Since this is a negative number, it means that there are no possible solutions to the equation. No further work is required.</Plural.Exact>
					<Plural.Exact value={1}> Because the discriminant is zero, the square root vanishes and there is only one possible solution. This solution is equal to {areEqualExceptOrder(solutionHalfSimplified, solution) ? <BM>{x} = {solutionHalfSimplified}.</BM> : <BM>{x} = {solutionHalfSimplified} = {solution}.</BM>}</Plural.Exact>
					<Plural.Exact value={2}> Since this is a positive number, it means that there are two solutions to the equation. These solutions can be simplified into {areEqualExceptOrder(solutionHalfSimplified, solution) ? <BM>{x} = {solutionHalfSimplified}.</BM> : <BM>{x} = {solutionHalfSimplified} = {solution}.</BM>} Entering a plus or a minus results in the two actual solutions {areEqualExceptOrder(firstSplit, first) ? <BM>{x}_1 = {firstSplit},</BM> : <BM>{x}_1 = {firstSplit} = {first},</BM>} {areEqualExceptOrder(secondSplit, second) ? <BM>{x}_2 = {secondSplit}.</BM> : <BM>{x}_2 = {secondSplit} = {second}.</BM>}</Plural.Exact>
					<Plural.Other>{null}</Plural.Other>
				</Plural>
			</Par>
			<Par>
				<Plural value={numSolutions}>
					<Plural.Exact value={1}>As final check, we insert the solution <M>{x}</M> into the original equation. This results in <BM>{firstEquation}.</BM> Simplifying all fractions shows that this equation holds, which means that the solution we found is correct.</Plural.Exact>
					<Plural.Exact value={2}>As final check, we insert the two solutions <M>{x}_1</M> and <M>{x}_2</M> into the original equation. This results in <BM>{firstEquation},</BM><BM>{secondEquation}.</BM> With quite some work (or through the use of a calculator) we can verify that both of these equations hold, so the solutions we found are correct.</Plural.Exact>
					<Plural.Other>{null}</Plural.Other>
				</Plural>
			</Par>
		</Translation>
	},
}

export function getCountFeedback({ optionCorrect }: { optionCorrect: boolean }) {
	return optionCorrect ? <FeedbackTranslation shared id="numSolutionsCorrect">That is correct!</FeedbackTranslation> : <FeedbackTranslation shared id="numSolutionsIncorrect">That is not correct. You might want to check the discriminant of your equation.</FeedbackTranslation>
}
