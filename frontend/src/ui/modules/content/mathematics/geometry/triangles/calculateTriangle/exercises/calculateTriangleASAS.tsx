import { roundToDigits } from '@step-wise/js-utils'
import { PrecisionNumber } from '@step-wise/physics-core'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, CornerLabel, LineLabel } from '@step-wise/drawing'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkGeometryEquation, checkTriangleRule, checkSolutionCount } from '../../../feedback'
import { GeometryFigure, getTrianglePoints } from '../../../figures'
import { trigonometryFeatures, trigonometryVariableFeatures, degreeSettings } from '../../../inputSettings'

import { CountAndAnswersInput, NumSolutionsInput, TriangleAnswers, TriangleRuleInput } from '../answers'

// Definition.
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleASAS
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, β, a, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with angles <M>{α}^\circ</M> and <M>{β}^\circ.</M> The side between these angles is <M>{c}</M>. Calculate the length of side <M>{a}</M> opposite the angle of <M>{α}^\circ.</M> Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={a} base="a" />
		</StepInputArea>
	</>
}

// Step 1.
const findRemainingAngle = {
	Problem({ parameters, solution }: Content['Problem']) {
		return <>
			<Par><Translation>Calculate the remaining angle <M>γ</M> of the triangle. Give your answer in degrees.</Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} showGamma={true} />
			<StepInputArea>
				<ExpressionInput fieldId="γ" prefix={<M>γ=</M>} preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, β, γ } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle always add up to <M>180^\circ</M> so <BM>{α}^\circ + {β}^\circ + γ = 180^\circ.</BM> The solution for <M>γ</M> is <BM>γ = 180^\circ - {α}^\circ - {β}^\circ = {γ}^\circ.</BM></Translation></Par>
	},
}

// Step 2.
const chooseRule = {
	Problem() {
		return <>
			<Par><Translation>Determine which rule we can apply here.</Translation></Par>
			<StepInputArea>
				<TriangleRuleInput />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par><Translation>Only two sides are involved. The third side is unknown and unnecessary. We therefore use the sine rule.</Translation></Par>
	},
}

// Step 3.
const setUpEquation = {
	Problem({ parameters: { a, c } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule directly using the sides <M>{a}</M> and <M>{c}.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([a])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { c, α, γ, equation, variables } }: Content['Solution']) {
		return <Par><Translation>Apply the sine rule to sides <M>{variables.a}</M> and <M>{c}.</M> Opposite side <M>{variables.a}</M> is angle <M>{α}^\circ.</M> Opposite side <M>{c}</M> is angle <M>{γ}^\circ.</M> The sine rule gives <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 4.
const countSolutions = {
	Problem({ parameters: { a } }: Content['Problem']) {
		return <>
			<Par><Translation>Determine how many valid solutions this equation has.</Translation></Par>
			<StepInputArea>
				<NumSolutionsInput variable={a} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">Geometrically, only one triangle satisfies the data. Drawing rays at the given angles from the endpoints of the known side gives exactly one intersection. Hence only one triangle is possible.</Translation></Par>
			<Par><Translation id="part2">Algebraically there is also only one solution. To find <M>{variables.a}</M> we need neither an inverse sine nor a quadratic equation. The equation is linear in <M>{variables.a}.</M> Therefore there is exactly one solution for <M>{variables.a}.</M></Translation></Par>
		</>
	},
}

// Step 5.
const solveEquation = {
	Problem({ parameters: { a } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the equation for <M>{a}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={a} base="a" count={1} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { aRaw, equation, variables } }: Content['Solution']) {
		return <Par><Translation>To find <M>{variables.a}</M> multiply both sides of the equation by <M>{equation.left.denominator}.</M> This gives <BM>{variables.a} = {aRaw}.</BM> This is the requested side length. It corresponds to <M>{variables.a} \approx {new PrecisionNumber(roundToDigits(aRaw.toNumber(), 3))}</M> which agrees with the figure.</Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution, showGamma }: Content['Problem'] & { showGamma?: boolean }) {
	const points = getTrianglePoints(solution.b, solution.c, solution.α)
	const { rotation, reflection, α, β, a, c } = parameters

	const labelSize = 30

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		<LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
		<CornerLabel positions={[points[0], points[1], points[2]]} size={{ pixelDistance: labelSize }}><M>{β}^\circ</M></CornerLabel>
		{showGamma ? <CornerLabel positions={[points[1], points[2], points[0]]} size={{ pixelDistance: labelSize }}><M>γ</M></CornerLabel> : null}
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [findRemainingAngle, chooseRule, setUpEquation, countSolutions, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTriangleRule }, numSolutions: { defaultMessage: checkSolutionCount }, equation: [checkGeometryEquation] } },
})
