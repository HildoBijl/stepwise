import { Translation, Condition } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, RightAngle, LineLabel } from '@step-wise/drawing'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { GeometryFigure, getRightTrianglePoints } from '../../../figures'
import { rootFeatures } from '../../../inputSettings'

// Definition.
const definition = exercises.mathematics.geometry.triangles.applyPythagoreanTheorem.exercises.applyPythagoreanTheoremGeneral
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { x } = solution

	return <>
		<Par><Translation>Given the triangle below, determine the unknown side <M>{x}</M>.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<ExpressionInput fieldId="ans" prefix={<M>{x}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([x])} />
		</StepInputArea>
	</>
}

// Step 1.
const setUpEquation = {
	Problem({ parameters: { a, b, c }, solution }: Content['Problem']) {
		const { x } = solution
		return <>
			<Par><Translation>Through the Pythagorean theorem, set up an equation linking the three sides of the triangle. Use the values <M>{a}</M>, <M>{b}</M> and <M>{c}</M>.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="algebra" features={rootFeatures} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { a, b, c, toFind, x, equation } }: Content['Solution']) {
		return <Par><Translation>We have the two legs <M>{toFind === 0 ? x : a}</M> and <M>{toFind === 1 ? x : b}</M> and the hypotenuse <M>{toFind === 2 ? x : c}</M>. The Pythagorean theorem now directly states that <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 2.
const solveSquared = {
	Problem({ solution }: Content['Problem']) {
		const { x } = solution
		return <>
			<Par><Translation>Solve this equation first for <M>{x}^2</M>.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ansSquared" prefix={<M>{x}^2=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, ansSquared, ansSquaredSimplified } }: Content['Solution']) {
		return <Par><Translation>We can directly find that <BM>{x}^2 = {ansSquared}.</BM> This can then still be simplified to <BM>{x}^2 = {ansSquaredSimplified}.</BM></Translation></Par>
	},
}

// Step 3.
const findLength = {
	Problem({ solution }: Content['Problem']) {
		const { x } = solution
		return <>
			<Par><Translation>Determine based on <M>{x}^2</M> the value of <M>{x}</M>.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ans" prefix={<M>{x}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, ansRaw, ans, ansCanBeSimplified } }: Content['Solution']) {
		return <Par><Translation>We take the square root of both sides of the equation. This gives us <BM>{x} = {ansRaw}.</BM> Note that, since we know that the requested distance is positive, we do not need to add a <M>\pm</M> here. <Condition value={ansCanBeSimplified}><Condition.True>Optionally, the above result can still be simplified to <BM>{x} = {ans}.</BM></Condition.True><Condition.False>The above result cannot be simplified further.</Condition.False></Condition></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution }: Content['Problem']) {
	const points = getRightTrianglePoints(solution.a, solution.b)
	const { rotation, reflection } = solution


	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<RightAngle positions={points} size={{ pixelDistance: 10 }} />
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{parameters.a}</M></LineLabel>
		<LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{parameters.b}</M></LineLabel>
		<LineLabel positions={[points[0], points[2]]} oppositeTo={points[1]}><M>{parameters.c}</M></LineLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [setUpEquation, solveSquared, findLength],
})
