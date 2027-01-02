import { roundToDigits } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import { PrecisionNumber } from '@step-wise/physics-core'
import { Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { Polygon, CornerLabel, LineLabel } from '@step-wise/drawing'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkSolutionCount } from '../../../feedback'
import { GeometryFigure, getTrianglePoints } from '../../../figures'

import { CountAndAnswersInput, TriangleAnswers } from '../answers'

// Definition.
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleASSA
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, β, a, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{a}</M> and <M>{c}.</M> The angle opposite the side of length <M>{a}</M> is <M>{α}^\circ.</M> Calculate the angle <M>{β}</M> between the two given sides. Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<CountAndAnswersInput variable={β} base="β" />
		</StepInputArea>
	</>
}

// Step 1.
const findPossibleAngles = {
	Problem({ parameters, solution }: Content['Problem']) {
		const { γ } = parameters
		return <>
			<Par><Translation>Find all possible values of the remaining angle <M>{γ}</M> of the triangle.</Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} showγ={true} />
			<StepInputArea>
				<CountAndAnswersInput variable={γ} base="γ" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { α, γ, a, c, equation, intermediateEquation, γ1 } }: Content['Solution']) {
		return <Par><Translation>We can find angle <M>{γ}</M> directly using the sine rule applied to sides <M>{a}</M> and <M>{c}.</M> Opposite side <M>{a}</M> is angle <M>{α}^\circ.</M> Opposite side <M>{c}</M> is angle <M>{γ}.</M> The sine rule gives <BM>{equation}.</BM> To solve this equation, first isolate <M>{intermediateEquation.left}.</M> We obtain <BM>{intermediateEquation}.</BM> Applying the inverse sine to both sides gives the first solution <BM>{γ}_1 = {γ1}.</BM> In this case a second solution is also possible, namely <BM>{γ}_2 = 180 - {γ}_1 = 180 - {γ1}.</BM> We have now found both solutions for <M>{γ}</M>.</Translation></Par>
	},
}

// Step 2.
const findRemainingAngles = {
	Problem({ parameters: { β, γ } }: Content['Problem']) {
		return <>
			<Par><Translation>For each possible value of <M>{γ}</M> determine the corresponding value of <M>{β}.</M></Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={β} base="β" count={2} />
			</StepInputArea>
		</>
	},
	Solution({ solution, parameters }: Content['Solution']) {
		const { α, β, γ, γ1, γ2, β1, β2 } = solution
		return <>
			<Par><Translation>The angles of a triangle always add up to <M>180^\circ.</M> This lets us find <M>{β}_1</M> and <M>{β}_2</M> directly as <BMList>
					<BMPart>{β}_1 = 180 - {α} - {γ}_1 = 180 - {α} - {γ1} = {asExpression(180, undefined, { angleUnit: 'degrees' }).subtract(α).combine()} - {γ1},</BMPart>
					<BMPart>{β}_2 = 180 - {α} - {γ}_2 = 180 - {α} - \left({γ2}\right) = {γ1} - {α}.</BMPart>
				</BMList> We can also evaluate these two solutions numerically. This gives <M>{β}_1 \approx {new PrecisionNumber(roundToDigits(β1.toNumber(), 3))}^\circ</M> and <M>{β}_2 \approx {new PrecisionNumber(roundToDigits(β2.toNumber(), 3))}^\circ.</M> The figure in the problem is based on <M>{β}_1.</M> We can also construct a triangle using <M>{β}_2</M> as shown below.</Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} useAlternative={true} />
		</>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution, useAlternative, showγ }: Content['Problem'] & { useAlternative?: boolean, showγ?: boolean }) {
	const points = getTrianglePoints(useAlternative ? solution.b2 : solution.b1, solution.c, solution.α)
	const { rotation, reflection, α, β, γ, a, c } = parameters

	const labelSize = 30

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel>
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
		{showγ ? <CornerLabel positions={[points[1], points[2], points[0]]} size={{ pixelDistance: labelSize }}><M>{γ}</M></CornerLabel> : null}
		<CornerLabel positions={[points[0], points[1], points[2]]} size={{ pixelDistance: labelSize }}><M>{β}</M></CornerLabel>
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [findPossibleAngles, findRemainingAngles],
	feedback: { fields: { numSolutions: { defaultMessage: checkSolutionCount } } },
})
