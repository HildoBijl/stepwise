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
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleSASS
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, a, b, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{b}</M> and <M>{c}.</M> The angle between these sides is <M>{α}^\circ.</M> Calculate the length <M>{a}</M> of the remaining side. Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={a} base="a" />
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
	Problem({ parameters: { α, a } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule directly using the angle of <M>{α}^\circ.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([a])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, a, b, c, equationRaw, equation } }: Content['Solution']) {
		return <Par><Translation>Apply the cosine rule relative to the angle of <M>{α}^\circ.</M> Opposite this angle is side <M>{a}.</M> The other sides are <M>{b}</M> and <M>{c}.</M> The cosine rule gives <BM>{equationRaw}.</BM> This can be simplified to <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 3.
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
			<Par><Translation id="part2">Algebraically there is also only one solution. To find <M>{variables.a}</M> we take a square root. This normally gives a second, negative solution, but a negative length is invalid. Hence there is only one suitable solution for <M>{variables.a}.</M></Translation></Par>
		</>
	},
}

// Step 4.
const solveEquation = {
	Problem({ parameters: { a } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the equation for <M>{a}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={a} base="a" count={1} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, α, aRaw } }: Content['Solution']) {
		return <Par><Translation>To find <M>{variables.a}</M> take the square root of both sides. A plus/minus sign is unnecessary because the side length is positive. (Reflecting the triangle about the angle of <M>{α}^\circ</M> does not give a new side length.) The result is <BM>{variables.a} = {aRaw}.</BM> This is the requested side length. It corresponds to <M>{variables.a} \approx {new PrecisionNumber(roundToDigits(aRaw.toNumber(), 3))}</M> which agrees with the figure.</Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution }: Content['Problem']) {
	const points = getTrianglePoints(solution.b, solution.c, solution.α)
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
