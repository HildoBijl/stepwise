import { Condition, Translation } from '@step-wise/i18n'
import { IntegerInput } from '@step-wise/basic-inputs'
import { type MonoExerciseComponentData, FeedbackTranslation, createMonoExerciseComponent, getIntegerFeedback } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { exercises as demoExercises } from '@step-wise/demo-exercises'

// Definition.
const enterInteger = demoExercises.inputs.enterInteger.exercises.enterInteger
type Content = MonoExerciseComponentData<typeof enterInteger>

// Problem.
function Problem({ parameters: { x } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Enter the number <M>{x}</M>.</Translation></p>
		<IntegerInput fieldId="ans" label={<Translation id="label">Enter <M>{x}</M> here</Translation>} prefix={<M>{x}=</M>} />
	</>
}

// Solution.
function Solution({ parameters: { x } }: Content['Solution']) {
	return <p>
		<Translation>You can click on the input field and type in the number <M>{x}</M>.<Condition value={x < 0}><Condition.True> A potential minus sign can also be added after typing in the number. The input field is smart enough to know that the minus sign must be at the front.</Condition.True></Condition></Translation>
	</p>
}

// Feedback.
function getFeedback({ input, solution, report, correct }: Content['getFeedback']) {
	const answer = input.ans
	const expected = solution?.ans
	if (!correct && expected !== undefined && expected !== 0 && answer === -expected) {
		return { ans: { correct: false, message: answer > 0
			? <FeedbackTranslation id="noMinusSign">You forgot the minus sign.</FeedbackTranslation>
			: <FeedbackTranslation id="unnecessaryMinusSign">Try removing the minus sign.</FeedbackTranslation> } }
	}
	return { ans: getIntegerFeedback(answer, report?.ans) }
}

// Build.
export const exerciseComponent = createMonoExerciseComponent(enterInteger, { Problem, Solution, getFeedback })
