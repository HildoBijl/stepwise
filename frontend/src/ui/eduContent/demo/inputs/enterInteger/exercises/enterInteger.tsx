import { Condition, Translation } from '@step-wise/i18n'
import { IntegerInput } from '@step-wise/basic-inputs'
import { type MonoExerciseComponentData, FeedbackTranslation, createFeedback, createMonoExerciseComponent } from '@step-wise/input-exercise-components'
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
// Temporary example of an exercise-specific feedback check taking precedence over the default hint.
const getFeedback = createFeedback<Content['getFeedback']>({
	ans: [({ input, solution, fieldReport }) => {
		const answer = input.ans
		const expectedEven = solution.ans % 2 === 0
		if (fieldReport.correct || typeof answer !== 'number' || (answer % 2 === 0) === expectedEven) return
		return expectedEven
			? <FeedbackTranslation id="expectedEven">The answer should be even.</FeedbackTranslation>
			: <FeedbackTranslation id="expectedOdd">The answer should be odd.</FeedbackTranslation>
	}],
})

// Build.
export const exerciseComponent = createMonoExerciseComponent(enterInteger, { Problem, Solution, getFeedback })
