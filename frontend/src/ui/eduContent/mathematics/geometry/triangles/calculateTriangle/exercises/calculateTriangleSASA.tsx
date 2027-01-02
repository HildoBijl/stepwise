import { roundToDigits } from '@step-wise/js-utils'
import { PrecisionNumber } from '@step-wise/physics-core'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, CornerLabel, LineLabel } from '@step-wise/drawing'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkSolutionCount } from '../../../feedback'
import { GeometryFigure, getTrianglePoints } from '../../../figures'
import { trigonometryVariableFeatures, degreeSettings } from '../../../inputSettings'

import { CountAndAnswersInput, TriangleAnswers } from '../answers'

// Definition.
const definition = exercises.mathematics.geometry.triangles.calculateTriangle.exercises.calculateTriangleSASA
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { α, β, b, c } = parameters
	return <>
		<Par><Translation>Consider a triangle with sides <M>{b}</M> and <M>{c}.</M> The angle between these sides is <M>{α}^\circ.</M> Calculate the angle <M>{β}</M> opposite the side of length <M>{b}.</M> Find all possible solutions and give your answer in mathematical notation.</Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} showβ={true} />
		<StepInputArea>
			<CountAndAnswersInput variable={β} base="β" />
		</StepInputArea>
	</>
}

// Step 1.
const findRemainingSide = {
	Problem({ parameters, solution }: Content['Problem']) {
		const { a } = parameters
		return <>
			<Par><Translation>Determine the remaining side <M>{a}.</M></Translation></Par>
			<ExerciseFigure parameters={parameters} solution={solution} showa={true} showβ={true} />
			<StepInputArea>
				<CountAndAnswersInput variable={a} base="a" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { equation1Raw, equation1, a, variables } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">First note that only one triangle is possible. Knowing an angle and its two adjacent sides determines the entire triangle.</Translation></Par>
			<Par><Translation id="part2">Side <M>{variables.a}</M> can then be found using the cosine rule, since all three sides are involved. We find <BM>{equation1Raw}.</BM> This simplifies to <BM>{equation1}.</BM> Solve for <M>{variables.a}</M> by taking the square root of both sides. The result is <BM>{variables.a} = {a}.</BM></Translation></Par>
		</>
	},
}

// Step 2.
const expressAngle = {
	Problem({ parameters: { β, a } }: Content['Problem']) {
		return <>
			<Par><Translation>Express <M>{β}</M> in terms of <M>{a}.</M> Solve for <M>{β}</M> as if <M>{a}</M> were known, but leave <M>{a}</M> as a variable. Do <em>not</em> substitute its previously calculated value yet.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="βRaw" prefix={<M>{β}=</M>} preset="full" features={trigonometryVariableFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([a])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { equation2Raw, equation2, intermediateEquation, βRaw, variables } }: Content['Solution']) {
		return <>
			<Par><Translation id="part1">We can use either the sine or cosine rule. The sine rule is less convenient because for angles greater than <M>90^\circ</M> it can return the wrong angle. We would have to check whether <M>{variables.β}</M> is greater or less than <M>{90}^\circ</M>. The cosine rule avoids this issue, so we use it.</Translation></Par>
			<Par><Translation id="part2">The cosine rule states that <BM>{equation2Raw}.</BM> Simplifying gives <BM>{equation2}.</BM> We want to solve for <M>{variables.β}.</M> First isolate <M>{intermediateEquation.left}</M> to obtain <BM>{intermediateEquation}.</BM> Applying the inverse cosine then gives <BM>{variables.β} = {βRaw}.</BM></Translation></Par>
		</>
	},
}

// Step 3.
const substituteSide = {
	Problem({ parameters: { β, a } }: Content['Problem']) {
		return <>
			<Par><Translation>Substitute the previously found solution for <M>{a}</M>.</Translation></Par>
			<StepInputArea>
				<TriangleAnswers variable={β} base="β" count={1} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { a, β, variables } }: Content['Solution']) {
		return <>
			<Par><Translation>Substitute <M>{variables.a}</M> with <M>{a}.</M> The simplified result is <BM>{variables.β} = {β}.</BM> This corresponds to an angle of <M>{variables.β} \approx {new PrecisionNumber(roundToDigits(β.toNumber(), 3))}^\circ</M> which agrees with the figure.</Translation></Par>
		</>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution, showa, showβ }: Content['Problem'] & { showa?: boolean, showβ?: boolean }) {
	const points = getTrianglePoints(solution.b, solution.c, solution.α)
	const { rotation, reflection, α, β, a, b, c } = parameters

	const labelSize = 30

	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		{showa ? <LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel> : null}
		<LineLabel positions={[points[2], points[0]]} oppositeTo={points[1]}><M>{b}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
		{showβ ? <CornerLabel positions={[points[0], points[1], points[2]]} size={{ pixelDistance: labelSize }}><M>{β}</M></CornerLabel> : null}
	</GeometryFigure>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [findRemainingSide, expressAngle, substituteSide],
	feedback: { fields: { numSolutions: { defaultMessage: checkSolutionCount } } },
})
