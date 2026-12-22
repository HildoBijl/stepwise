import { Translation } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { IntegerInput, MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { type StepExerciseComponentData, FeedbackTranslation, StepInputArea, Substep, createStepExerciseComponent } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { exercises as demoExercises } from '@step-wise/demo-exercises'

// Definition.
const definition = demoExercises.stepExercises.summationAndMultiplication.exercises.summationAndMultiplication2
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ parameters: { a, b, c, d } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Calculate <M>{a} \cdot {b} + {c} \cdot {d}</M>.</Translation></p>
		<StepInputArea><IntegerInput fieldId="ans" positive prefix={<M>{a} \cdot {b} + {c} \cdot {d} =</M>} label={<Translation id="label">Answer</Translation>} /></StepInputArea>
	</>
}

// Step 1.
function OrderProblem({ parameters: { mapping } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Determine which operation must be applied first.</Translation></p>
		<StepInputArea><MultipleChoiceInput fieldId="order" mapping={mapping} choices={[
			<Translation id="addition">Addition comes first, before multiplication.</Translation>,
			<Translation id="multiplication">Multiplication comes first, before addition.</Translation>,
		]} /></StepInputArea>
	</>
}

function OrderSolution() {
	return <p><Translation>Multiplication always comes before addition.</Translation></p>
}

// Step 2.
function MultiplicationProblem({ parameters: { a, b, c, d } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Calculate the multiplications.</Translation></p>
		<StepInputArea>
			<InputGroup>
				<Substep substep={1}><IntegerInput fieldId="ab" positive prefix={<M>{a} \cdot {b} =</M>} label={<Translation id="firstLabel">Step answer</Translation>} /></Substep>
				<Substep substep={2}><IntegerInput fieldId="cd" positive prefix={<M>{c} \cdot {d} =</M>} label={<Translation id="secondLabel">Step answer</Translation>} /></Substep>
			</InputGroup>
		</StepInputArea>
	</>
}

function MultiplicationSolution({ parameters: { a, b, c, d } }: Content['Solution']) {
	return <p><Translation>The results of the multiplications are <M>{a} \cdot {b} = {a*b}</M> and <M>{c} \cdot {d} = {c*d}</M>.</Translation></p>
}

// Step 3.
function AdditionProblem({ parameters: { a, b, c, d } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Calculate the addition.</Translation></p>
		<StepInputArea><IntegerInput fieldId="ans" positive prefix={<M>{a*b} + {c*d} =</M>} label={<Translation id="label">Final answer</Translation>} /></StepInputArea>
	</>
}

function AdditionSolution({ parameters: { a, b, c, d } }: Content['Solution']) {
	return <p><Translation>In the end we add everything together. This gives us the final result <M>{a*b} + {c*d} = {a*b+c*d}</M>.</Translation></p>
}

// Feedback.
const orderFeedback = {
	0: <FeedbackTranslation group="order" id="incorrect">That's not correct. Addition always comes last. (Unless it's prioritized by brackets, which is not the case here.)</FeedbackTranslation>,
	1: <FeedbackTranslation group="order" id="correct">Yes! Multiplication indeed comes first.</FeedbackTranslation>,
}

// Build.
export const exerciseComponent = createStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: OrderProblem, Solution: OrderSolution },
		{ Problem: MultiplicationProblem, Solution: MultiplicationSolution },
		{ Problem: AdditionProblem, Solution: AdditionSolution },
	],
	feedback: { fields: { order: orderFeedback } },
})
