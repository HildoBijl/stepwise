import { Vector } from '@step-wise/geometry'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, RightAngle, LineLabel } from '@step-wise/drawing'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { GeometryFigure } from '../../../figures'
import { rootFeatures } from '../../../inputSettings'

// Definition.
const definition = exercises.mathematics.geometry.triangles.applySimilarTriangles.exercises.applySimilarTrianglesGeneral
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters, solution }: Content['Problem']) {
	const { La, Lb, Lc, x, y, z } = solution

	return <>
		<Par><Translation>The triangle below with side <M>{z}</M> is similar to a <M>\left({La},{Lb},{Lc}\right)</M> triangle. Find the unknown sides <M>{x}</M> and <M>{y}.</M></Translation></Par>
		<ExerciseFigure parameters={parameters} solution={solution} />
		<StepInputArea>
			<InputGroup>
				<ExpressionInput fieldId="ans1" prefix={<M>{x}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([])} />
				<ExpressionInput fieldId="ans2" prefix={<M>{y}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([])} />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const firstEquation = {
	Problem({ solution }: Content['Problem']) {
		const { x, z } = solution
		return <>
			<Par><Translation>First consider side <M>{x}.</M> Set up an equation containing both the known side <M>{z}</M> and the unknown side <M>{x}</M>.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation1" preset="algebra" features={rootFeatures} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, z, equation1 } }: Content['Solution']) {
		return <Par><Translation>Similarity means that the ratio of corresponding sides is constant. Considering the sides with lengths <M>{z}</M> and <M>{x},</M> we obtain <BM>{equation1}.</BM></Translation></Par>
	},
}

// Step 2.
const firstLength = {
	Problem({ solution }: Content['Problem']) {
		const { x } = solution
		return <>
			<Par><Translation>Solve this equation for <M>{x}.</M></Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ans1" prefix={<M>{x}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, ans1Raw, ans1 } }: Content['Solution']) {
		return <Par><Translation>The solution follows directly as <BM>{x} = {ans1Raw} = {ans1}.</BM></Translation></Par>
	},
}

// Step 3.
const secondEquation = {
	Problem({ solution }: Content['Problem']) {
		const { y, z } = solution
		return <>
			<Par><Translation>Next consider side <M>{y}.</M> Set up an equation containing both the known side <M>{z}</M> and the unknown side <M>{y}</M>.</Translation></Par>
			<StepInputArea>
				<EquationInput fieldId="equation2" preset="algebra" features={rootFeatures} validateDomainValue={validateWithVariables([y])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { y, z, equation2 } }: Content['Solution']) {
		return <Par><Translation>Similarity means that the ratio of corresponding sides is constant. Considering the sides with lengths <M>{z}</M> and <M>{y},</M> we obtain <BM>{equation2}.</BM></Translation></Par>
	},
}

// Step 4.
const secondLength = {
	Problem({ solution }: Content['Problem']) {
		const { y } = solution
		return <>
			<Par><Translation>Solve this equation for <M>{y}.</M></Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="ans2" prefix={<M>{y}=</M>} preset="numeric" features={rootFeatures} validateDomainValue={validateWithVariables([])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { y, ans2Raw, ans2 } }: Content['Solution']) {
		return <Par><Translation>The solution follows directly as <BM>{y} = {ans2Raw} = {ans2}.</BM></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ parameters, solution }: Content['Problem']) {
	const { triangle1, triangle2 } = getPoints(solution)
	const { rotation, reflection, La, Lb, Lc } = solution


	// Render the figure.
	return <GeometryFigure points={[...triangle1, ...triangle2]} rotation={rotation} reflection={reflection}>
		<Polygon positions={triangle1} style={{ fill: '#aaccff' }} />
		<RightAngle positions={triangle1} size={{ pixelDistance: 10 }} />

		<LineLabel positions={[triangle1[0], triangle1[1]]} oppositeTo={triangle1[2]}><M>{parameters.a}</M></LineLabel>
		<LineLabel positions={[triangle1[1], triangle1[2]]} oppositeTo={triangle1[0]}><M>{parameters.b}</M></LineLabel>
		<LineLabel positions={[triangle1[0], triangle1[2]]} oppositeTo={triangle1[1]}><M>{parameters.c}</M></LineLabel>

		<Polygon positions={triangle2} style={{ fill: '#ffffff' }} />
		<RightAngle positions={triangle2} size={{ pixelDistance: 6 }} />

		<LineLabel positions={[triangle2[0], triangle2[1]]} oppositeTo={triangle2[2]} distance={{ pixelDistance: 4 }}><M>{La}</M></LineLabel>
		<LineLabel positions={[triangle2[1], triangle2[2]]} oppositeTo={triangle2[0]} distance={{ pixelDistance: 4 }}><M>{Lb}</M></LineLabel>
		<LineLabel positions={[triangle2[0], triangle2[2]]} oppositeTo={triangle2[1]} distance={{ pixelDistance: 4 }}><M>{Lc}</M></LineLabel>
	</GeometryFigure>
}

function getPoints(solution: Content['Problem']['solution']) {
	const { La, Lb } = solution
	const shiftFactor = 0.7
	const sizeFactor = 0.3
	const triangle2Start = new Vector(La.toNumber() * shiftFactor, Lb.toNumber() * shiftFactor)
	return {
		triangle1: [
			new Vector(La.toNumber(), 0),
			new Vector(0, 0),
			new Vector(0, Lb.toNumber()),
		] as const,
		triangle2: [
			triangle2Start.add(new Vector(La.toNumber() * sizeFactor, 0)),
			triangle2Start,
			triangle2Start.add(new Vector(0, Lb.toNumber() * sizeFactor)),
		] as const,
	}
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [firstEquation, firstLength, secondEquation, secondLength],
})
