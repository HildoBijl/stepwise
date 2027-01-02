import { roundToDigits } from '@step-wise/js-utils'
import { PrecisionNumber } from '@step-wise/physics-core'
import { Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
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
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleSSAS
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, a, b, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{a}</M> and <M>{c}.</M> The angle opposite the side of length <M>{a}</M> is <M>{α}^\circ.</M> Calculate the length <M>{b}</M> of the remaining side. Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={b} base="b" />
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
		return <Par><Translation>All three sides are involved: two known sides and one unknown side. Only one angle is given. The cosine rule can therefore give the remaining side directly.</Translation></Par>
	},
}

// Step 2.
const setUpEquation = {
	Problem({ parameters: { α, b } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule directly using the angle of <M>{α}^\circ.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([b])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, a, b, c, equationRaw, equation } }: Content['Solution']) {
		return <Par><Translation>Apply the cosine rule relative to the angle of <M>{α}^\circ.</M> Opposite this angle is side <M>{a}.</M> The other sides are <M>{b}</M> and <M>{c}.</M> The cosine rule gives <BM>{equationRaw}.</BM> This can be simplified to <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 3.
const countSolutions = {
	Problem({ parameters: { b } }: Content['Problem']) {
		return <>
			<Par><Translation>Determine how many valid solutions this equation has.</Translation></Par>
			<StepInputArea>
				<NumSolutionsInput variable={b} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, a, b, c } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">Geometrically, two triangles satisfy the data. We know the sides of length <M>{a}</M> and <M>{c}</M> and the angle of <M>{α}^\circ.</M> Rotating the side of length <M>{a}</M> so that <M>{b}</M> becomes smaller gives a second triangle, also with an angle of <M>{α}^\circ.</M> Hence two triangles are possible.</Translation></Par>
			<Par><Translation id="part2">Algebraically there are also two solutions. The given equation is quadratic in <M>{b}.</M> Its discriminant is positive, so it has two solutions. Evaluating them shows that both are positive and thus valid.</Translation></Par>
		</>
	},
}

// Step 4.
const solveEquation = {
	Problem({ parameters: { b } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the equation for <M>{b}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={b} base="b" count={2} />
			</StepInputArea>
		</>
	},
	Solution({ solution, parameters }: Content['Solution']) {
		const { equationInStandardForm, variables, b1, b2 } = solution
		return <>
			<Par><Translation id="part1">To find <M>{variables.b}</M> first put the equation in standard form. This gives <BM>{equationInStandardForm}.</BM> Applying the quadratic formula gives the two solutions <BMList>
				<BMPart>{variables.b}_1 = {b1},</BMPart>
				<BMPart>{variables.b}_2 = {b2}.</BMPart>
			</BMList> We can also evaluate these numerically, obtaining <M>{variables.b}_1 \approx {new PrecisionNumber(roundToDigits(b1.toNumber(), 3))}</M> and <M>{variables.b}_2 \approx {new PrecisionNumber(roundToDigits(b2.toNumber(), 3))}.</M> Both numbers are positive and therefore valid lengths.</Translation></Par>
			<Par><Translation id="part2">The figure in the problem is based on <M>{variables.b}_1.</M> We can also construct a triangle using <M>{variables.b}_2</M> as shown below.</Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} useAlternative={true} />
		</>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution, useAlternative }: Content['Problem'] & { useAlternative?: boolean }) {
	const points = getTrianglePoints(useAlternative ? solution.b2 : solution.b1, solution.c, solution.α)
	const { rotation, reflection, α, a, b, c } = parameters

	const labelSize = 30

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		<LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel>
		<LineLabel positions={[points[2], points[0]]} oppositeTo={points[1]}><M>{b}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [chooseRule, setUpEquation, countSolutions, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTriangleRule }, numSolutions: { defaultMessage: checkSolutionCount }, equation: [checkGeometryEquation] } },
})
