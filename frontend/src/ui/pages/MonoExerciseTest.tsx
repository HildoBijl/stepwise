import { IntegerInput } from '@step-wise/basic-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { LocalExerciseSession } from '@step-wise/exercise-manager'
import { createMonoExerciseComponent } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'

const enterInteger = demoExercises.inputs.enterInteger.exercises.enterInteger
const component = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x }, readOnly }) => <>
		<p>Enter the number <M>{x}</M>.</p>
		<IntegerInput fieldId="ans" label={<>Enter <M>{x}</M> here</>} prefix={<M>{x}=</M>} readOnly={readOnly} />
	</>,
	Solution: ({ parameters: { x } }) => <p>
		Click the input field and type <M>{x}</M>.
		{x < 0 && ' You can also add the minus sign after typing the number.'}
	</p>,
	getFeedback: ({ input, solution, correct }) => {
		const answer = input.ans
		const expected = solution?.ans
		if (correct || typeof answer !== 'number' || typeof expected !== 'number' || answer !== -expected) return {}
		return { ans: { correct: false, message: answer > 0 ? 'You forgot the minus sign.' : 'Try removing the minus sign.' } }
	},
	allowInsertSolution: true,
})

const exercises = [{ exerciseId: 'enterInteger', definition: enterInteger, component }]

export function MonoExerciseTest() {
	return <LocalExerciseSession
		exercises={exercises}
		context={undefined}
		mode="demo"
		fallback="Starting exercise…"
	/>
}
