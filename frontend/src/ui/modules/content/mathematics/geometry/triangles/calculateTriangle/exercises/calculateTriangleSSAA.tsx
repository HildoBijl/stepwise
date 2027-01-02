import { roundToDigits } from '@step-wise/js-utils'
import { PrecisionNumber } from '@step-wise/physics-core'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, CornerLabel, LineLabel } from '@step-wise/drawing'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkGeometryEquation, checkTriangleRule, checkSolutionCount } from '../../../feedback'
import { GeometryFigure, getTrianglePoints } from '../../../figures'
import { trigonometryVariableFeatures, degreeSettings } from '../../../inputSettings'

import { CountAndAnswersInput, NumSolutionsInput, TriangleAnswers, TriangleRuleInput } from '../answers'

// Definition.
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleSSAA
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, γ, a, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{a}</M> and <M>{c}.</M> The angle opposite the side of length <M>{a}</M> is <M>{α}^\circ.</M> Calculate the angle <M>{γ}</M> opposite the side of length <M>{c}.</M> Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={γ} base="γ" />
		</StepInputArea>
	</>
}

// Step 1.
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

// Step 2.
const setUpEquation = {
	Problem({ parameters: { γ, a, c } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule directly using the sides <M>{a}</M> and <M>{c}.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([γ])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, γ, a, c, equation } }: Content['Solution']) {
		return <Par><Translation>Apply the sine rule to sides <M>{a}</M> and <M>{c}.</M> Opposite side <M>{a}</M> is angle <M>{α}^\circ.</M> Opposite side <M>{c}</M> is angle <M>{γ}.</M> The sine rule gives <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 3.
const countSolutions = {
	Problem({ parameters: { γ } }: Content['Problem']) {
		return <>
			<Par><Translation>Determine how many valid solutions this equation has.</Translation></Par>
			<StepInputArea>
				<NumSolutionsInput variable={γ} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, γ, a, c } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">Geometrically, two triangles satisfy the data. We know the sides of length <M>{a}</M> and <M>{c}</M> and the angle of <M>{α}^\circ.</M> Rotating the side of length <M>{a}</M> so that the remaining side becomes smaller gives a second triangle, also with an angle of <M>{α}^\circ.</M> Hence two triangles are possible.</Translation></Par>
			<Par><Translation id="part2">Algebraically there are also two solutions. To solve for <M>{γ}</M> we apply the inverse sine. A second solution lies in the range from <M>0^\circ</M> to <M>180^\circ.</M> Therefore there are two possible solutions.</Translation></Par>
		</>
	},
}

// Step 4.
const solveEquation = {
	Problem({ parameters: { γ } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the equation for <M>{γ}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={γ} base="γ" count={2} />
			</StepInputArea>
		</>
	},
	Solution({ solution, parameters }: Content['Solution']) {
		const { intermediateEquation, variables, γ1, γ2 } = solution
		return <>
			<Par><Translation id="part1">To find <M>{variables.γ}</M> first isolate <M>{intermediateEquation.left}</M> This gives <BM>{intermediateEquation}.</BM> Applying the inverse sine to both sides gives the first solution <BM>{variables.γ}_1 = {γ1}.</BM> In this case there is also a second solution, namely <BM>{variables.γ}_2 = 180^\circ - {variables.γ}_1 = 180^\circ - {γ1}.</BM> We have now found both solutions.</Translation></Par>
			<Par><Translation id="part2">We can also evaluate the two solutions numerically. This gives <M>{variables.γ}_1 \approx {new PrecisionNumber(roundToDigits(γ1.toNumber(), 3))}^\circ</M> and <M>{variables.γ}_2 \approx {new PrecisionNumber(roundToDigits(γ2.toNumber(), 3))}^\circ.</M> The figure in the problem is based on <M>{variables.γ}_1.</M> We can also construct a triangle using <M>{variables.γ}_2</M> as shown below.</Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} useAlternative={true} />
		</>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution, useAlternative }: Content['Problem'] & { useAlternative?: boolean }) {
	const points = getTrianglePoints(useAlternative ? solution.b2 : solution.b1, solution.c, solution.α)
	const { rotation, reflection, α, γ, a, c } = parameters

	const labelSize = 30

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel>
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
		<CornerLabel positions={[points[1], points[2], points[0]]} size={{ pixelDistance: labelSize }}><M>{γ}</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [chooseRule, setUpEquation, countSolutions, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTriangleRule }, numSolutions: { defaultMessage: checkSolutionCount }, equation: [checkGeometryEquation] } },
})
