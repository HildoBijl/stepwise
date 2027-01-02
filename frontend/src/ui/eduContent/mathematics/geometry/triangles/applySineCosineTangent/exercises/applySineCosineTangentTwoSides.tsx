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
const definition = exercises.mathematics.geometry.triangles.applySineCosineTangent.exercises.applySineCosineTangentTwoSides
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { beta } = parameters
	const { a, b, c, notGiven } = solution

	return <>
		<Par><Translation>Consider the triangle below with sides <M>{notGiven === 0 ? b : a}</M> and <M>{notGiven === 2 ? b : c}.</M> Calculate the angle <M>{beta}.</M> Work in degrees and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<ExpressionInput fieldId="ans" prefix={<M>{beta}=</M>} preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} />
		</StepInputArea>
	</>
}

// Step 1.
const chooseRule = {
	Problem() {
		return <>
			<Par><Translation>Identify the given sides relative to the angle. Use them to determine the appropriate rule.</Translation></Par>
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
		const { beta } = parameters
		return <>
			<Par><Translation>Apply the rule directly to the given triangle with angle <M>{parameters.beta}.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([beta])} />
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
		const { beta } = parameters
		return <>
			<Par><Translation>Solve the equation for <M>{beta}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ans" prefix={<M>{beta}=</M>} preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} />
			</StepInputArea>
		</>
	},
	Solution({ parameters, solution }: Content['Solution']) {
		const { beta } = parameters
		const { ansRaw, ans, canSimplifyAns } = solution
		return <Par><Translation>To find <M>{beta}</M>, apply the inverse trigonometric function to both sides of the equation. This gives <BM>{beta} = {ansRaw}.</BM> <Condition value={canSimplifyAns}><Condition.True>Optionally, simplify further to <BM>{beta} = {ans}{ans.isInteger() ? `^\\circ` : ``}.</BM></Condition.True><Condition.False>{null}</Condition.False></Condition></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution }: Content['Problem']) {
	const points = getRightTrianglePoints(solution.a, solution.b)
	const { rotation, reflection, a, b, c, notGiven } = solution

	const labelSize = 26

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<RightAngle positions={points} size={{ pixelDistance: 10 }} />

		{notGiven === 0 ? null : <LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{a}</M></LineLabel>}
		{notGiven === 1 ? null : <LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{b}</M></LineLabel>}
		{notGiven === 2 ? null : <LineLabel positions={[points[0], points[2]]} oppositeTo={points[1]}><M>{c}</M></LineLabel>}
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{parameters.beta}</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [chooseRule, setUpEquation, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTrigonometryRule }, equation: [checkGeometryEquation], ans: [checkGeometryEquation] } },
})
