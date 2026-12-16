import { IntegerInput } from '@step-wise/basic-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { Condition, Translation } from '@step-wise/i18n'
import { createMonoExerciseComponent, getIntegerFeedback } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'

const enterInteger = demoExercises.inputs.enterInteger.exercises.enterInteger
const address = { folder: ['eduContent', 'demo', 'inputs'], catalog: 'enterInteger', group: ['practice', 'enterInteger'] } as const
const problemAddress = { ...address, group: [...address.group, 'problem'] } as const
const feedbackAddress = { ...address, group: [...address.group, 'feedback'] } as const

export const exerciseComponent = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x }, readOnly }) => <>
		<p><Translation {...problemAddress} id="text">Enter the number <M>{x}</M>.</Translation></p>
		<IntegerInput fieldId="ans" label={<Translation {...problemAddress} id="label">Enter <M>{x}</M> here</Translation>} prefix={<M>{x}=</M>} readOnly={readOnly} />
	</>,
	Solution: ({ parameters: { x } }) => <p>
		<Translation {...address} id="solution">You can click on the input field and type in the number <M>{x}</M>.<Condition value={x < 0}><Condition.True> A potential minus sign can also be added after typing in the number. The input field is smart enough to know that the minus sign must be at the front.</Condition.True></Condition></Translation>
	</p>,
	getFeedback: ({ input, solution, report, correct }) => {
		const answer = input.ans
		const expected = solution?.ans
		if (!correct && typeof answer === 'number' && typeof expected === 'number' && answer !== 0 && answer === -expected) {
			return { ans: { correct: false, message: answer > 0
				? <Translation {...feedbackAddress} id="noMinusSign">You forgot the minus sign.</Translation>
				: <Translation {...feedbackAddress} id="unnecessaryMinusSign">Try removing the minus sign.</Translation> } }
		}
		return { ans: getIntegerFeedback(answer, report?.ans) }
	},
})
