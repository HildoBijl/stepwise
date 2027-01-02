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
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleSSSA
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, a, b, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{a},</M> <M>{b}</M> and <M>{c}.</M> Calculate the angle <M>{α}</M> (in degrees) between the sides of length <M>{b}</M> and <M>{c}.</M> Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={α} base="α" />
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
		return <Par><Translation>Three sides are given and no angles are known. The cosine rule can directly determine any required angle.</Translation></Par>
	},
}

// Step 2.
const setUpEquation = {
	Problem({ parameters: { α } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule directly using angle <M>{α}.</M> Write down the equation.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation" preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([α])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, a, b, c, equationRaw, equation } }: Content['Solution']) {
		return <Par><Translation>Apply the cosine rule relative to angle <M>{variables.α}.</M> Opposite this angle is side <M>{a}.</M> The other sides are <M>{b}</M> and <M>{c}.</M> The cosine rule gives <BM>{equationRaw}.</BM> This can be simplified to <BM>{equation}.</BM></Translation></Par>
	},
}

// Step 3.
const countSolutions = {
	Problem({ parameters: { α } }: Content['Problem']) {
		return <>
			<Par><Translation>Determine how many valid solutions this equation has.</Translation></Par>
			<StepInputArea>
				<NumSolutionsInput variable={α} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">Geometrically, only one triangle satisfies the data. Three known sides determine a unique triangle, provided the sum of any two sides is greater than the third. That condition is satisfied here.</Translation></Par>
			<Par><Translation id="part2">Algebraically there is also only one solution. To find <M>{variables.α}</M> we apply the inverse cosine, which gives one solution in the triangle angle range from <M>0^\circ</M> to <M>180^\circ</M>.</Translation></Par>
		</>
	},
}

// Step 4.
const solveEquation = {
	Problem({ parameters: { α } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the equation for <M>{α}.</M> Use mathematical notation. You may leave functions such as sin, cos or tan in your answer.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={α} base="α" count={1} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, intermediateEquation, α } }: Content['Solution']) {
		return <Par><Translation>To find <M>{variables.α}</M> first isolate <M>{intermediateEquation.left}.</M> This gives <BM>{intermediateEquation}.</BM> Then apply the inverse cosine to both sides. The result is <BM>{variables.α} = {α}.</BM> This is the requested angle. It corresponds to <M>{variables.α} \approx {new PrecisionNumber(roundToDigits(α.toNumber(), 3))}^\circ</M> which agrees with the figure.</Translation></Par>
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
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [chooseRule, setUpEquation, countSolutions, solveEquation],
	feedback: { fields: { rule: { defaultMessage: checkTriangleRule }, numSolutions: { defaultMessage: checkSolutionCount }, equation: [checkGeometryEquation] } },
})
