import { Translation, Condition } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, RightAngle, CornerLabel, LineLabel } from '@step-wise/drawing'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkGeometryEquation, checkTrigonometryRule } from '../../../feedback'
import { GeometryFigure, getRightTrianglePoints } from '../../../figures'
import { trigonometryFeatures, trigonometryVariableFeatures, degreeSettings } from '../../../inputSettings'

import { TrigonometryRuleInput, TrigonometryRuleSolution } from '../rules'

// Definition.
const definition = exercises.mathematics.geometry.triangles.applySineCosineTangent.exercises.applySineCosineTangentSideAndAngle
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { x, beta, y } = solution

	return <>
		<Par><Translation>Consider the triangle below with side <M>{x}</M> and angle <M>{beta}^\circ.</M> Calculate the unknown side <M>{y}.</M> Work in degrees and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<ExpressionInput fieldId="ans" prefix={<M>{y}=</M>} preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} />
		</StepInputArea>
	</>
}

// Step 1.
const chooseRule = {
	Problem() {
		return <>
			<Par><Translation>Identify the given and requested sides relative to the angle. Use them to determine the appropriate rule.</Translation></Par>
			<StepInputArea>
				<TrigonometryRuleInput />
			</StepInputArea>
		</>
	},
	Solution({ solution: { rule } }: Content['Solution']) {
		return <Par><TrigonometryRuleSolution rule={rule} /></Par>
	},
}

// Step 2.
const setUpEquation = {
	Problem({ parameters }: Content['Problem']) {
		const { y } = parameters
		return <>
			<Par><Translation>Apply the rule directly to the given triangle with unknown side <M>{y}.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([y])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { equation } }: Content['Solution']) {
		return <Par><Translation>Applying the selected rule to the given triangle gives <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ parameters }: Content['Problem']) {
		const { y } = parameters
		return <>
			<Par><Translation>Solve the equation for <M>{y}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ans" prefix={<M>{y}=</M>} preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { y, ansRaw, ans, canSimplifyAns } }: Content['Solution']) {
		return <Par><Translation>Rearranging the equation gives <BM>{y} = {ansRaw}.</BM> <Condition value={canSimplifyAns}><Condition.True>Optionally, simplify further to <BM>{y} = {ans}.</BM></Condition.True><Condition.False>{null}</Condition.False></Condition></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution }: Content['Problem']) {
	const points = getRightTrianglePoints(solution.a, solution.b)
	const pointsInSideOrder = [points[2], points[0], points[1]] as const
	const { rotation, reflection, known, x, requested, y } = solution

	const labelSize = 34

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<RightAngle positions={points} size={{ pixelDistance: 10 }} />

		<LineLabel positions={[pointsInSideOrder[(known + 1) % 3]!, pointsInSideOrder[(known + 2) % 3]!]} oppositeTo={pointsInSideOrder[known]!}><M>{x}</M></LineLabel>
		<LineLabel positions={[pointsInSideOrder[(requested + 1) % 3]!, pointsInSideOrder[(requested + 2) % 3]!]} oppositeTo={pointsInSideOrder[requested]!}><M>{y}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{parameters.beta}^\circ</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [chooseRule, setUpEquation, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTrigonometryRule }, equation: [checkGeometryEquation], ans: [checkGeometryEquation] } },
})
