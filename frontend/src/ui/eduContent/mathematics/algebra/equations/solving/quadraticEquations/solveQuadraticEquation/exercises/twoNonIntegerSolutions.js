import React from 'react'

import { integerRange } from '@step-wise/js-utils'
import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'

import { Par } from 'ui/components'
import { InputSpace, useInput, selectRandomIncorrect } from 'ui/form'
import { MultipleChoice, ExpressionInput } from 'ui/inputs'
import { useSolution, StepExercise, getFieldInputFeedback, getFieldInputListFeedback, getMCFeedback, FeedbackTranslation, SharedProblemTranslation } from 'ui/eduTools'

export default function Exercise() {
	return <StepExercise Problem={Problem} steps={steps} getFeedback={getFeedback} />
}

const Problem = () => {
	const { x, equation } = useSolution()
	const numSolutions = useInput('numSolutions')
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Find all possible solutions for <M>{x}</M> and simplify them as much as possible. (This includes pulling factors out of roots and canceling factors within fractions.)</Translation></Par>
		<InputSpace>
			<NumSolutionsInput />
			{numSolutions ? <Par>
				{integerRange(1, numSolutions).map(index => <ExpressionInput key={index} id={`ans${index}`} prelabel={numSolutions === 1 ? <M>x=</M> : <M>{x}_{index}=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} persistent={true} />
				)}
			</Par> : null}
		</InputSpace>
	</>
}

const steps = [
	{
		Problem: () => {
			const { variables } = useSolution()
			const { x } = variables
			return <>
				<Par><Translation>Find the values for <M>a</M>, <M>b</M> and <M>c</M> so that the given equation matches the standard form for quadratic equations <M>a{x}^2 + b{x}+c = 0</M>.</Translation></Par>
				<InputSpace>
					<Par>
						<ExpressionInput id="a" prelabel={<M>a=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} />
						<ExpressionInput id="b" prelabel={<M>b=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} />
						<ExpressionInput id="c" prelabel={<M>c=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ a, b, c }) => {
			return <Par><Translation>By comparing the equations, we can see that <M>a = {a}</M>, <M>b = {b}</M> and <M>c = {c}</M>.</Translation></Par>
		},
	},
	{
		Problem: ({ x }) => {
			return <>
				<Par><Translation>Substitute <M>a</M>, <M>b</M> and <M>c</M> into the quadratic formula. (You can use the plus/minus symbol from the app's internal keyboard, or type &quot;pm&quot;.)</Translation></Par>
				<InputSpace>
					<Par>
						<ExpressionInput id="solutionFull" prelabel={<M>{x}=</M>} size="l" settings={{ ...ExpressionInput.settings.numericWithRoots, plusMinus: true }} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ a, b, c, solutionFull }) => {
			return <Par><Translation>The quadratic formula states that <BM>x = \frac(-b \pm \sqrt(b^2 - 4ac))(2a).</BM> Entering the values <M>a = {a}</M>, <M>b = {b}</M> and <M>c = {c}</M> turns this into <BM>{solutionFull}.</BM></Translation></Par>
		},
	},
	{
		Problem: () => {
			return <>
				<Par><Translation>Calculate the value of the discriminant (the number within the square root).</Translation></Par>
				<InputSpace>
					<Par>
						<ExpressionInput id="D" prelabel={<M>b^2 - 4ac=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ DFull, D }) => {
			return <Translation>
				<Par>We can directly calculate that <M>{DFull}</M> equals <M>{D}</M>.</Par>
			</Translation>
		},
	},
	{
		Problem: ({ x }) => {
			return <>
				<Par><Translation>Based on the value of the discriminant, determine how many solutions the given equation has.</Translation></Par>
				<InputSpace>
					<NumSolutionsInput x={x} />
				</InputSpace>
			</>
		},
		Solution: () => {
			return <Translation>
				<Par>When the discriminant is larger than zero, then the equation will have two valid solutions. After all, the plus/minus symbol will result in two different values.</Par>
			</Translation>
		},
	},
	{
		Problem: ({ x }) => {
			const { numSolutions } = useSolution()
			return <>
				<Par><Translation>Find the solutions of the given equation and write them down separately from one another, simplified as much as possible.</Translation></Par>
				<InputSpace>
					<Par>
						{integerRange(1, numSolutions).map(index => <ExpressionInput key={index} id={`ans${index}`} prelabel={numSolutions === 1 ? <M>x=</M> : <M>{x}_{index}=</M>} size="l" settings={ExpressionInput.settings.numericWithRoots} validate={ExpressionInput.validation.numeric} persistent={true} />
						)}
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ x, solutionHalfSimplified, solution, solutionsSplit, solutions, equationsSubstituted }) => {
			return <Translation>
				<Par>It is wise to first simplify the expression with the plus/minus. This gets us <BM>{x} = {solutionHalfSimplified} = {solution}.</BM> Once it's been simplified, we enter either a plus or a minus. This gives the two solutions <BM>{x}_1 = {solutionsSplit[0]} = {solutions[0]},</BM><BM>{x}_2 = {solutionsSplit[1]} = {solutions[1]}.</BM></Par>
				<Par>As final check, we insert the two solutions <M>{x}_1</M> and <M>{x}_2</M> into the original equation. This results in <BM>{equationsSubstituted[0]},</BM><BM>{equationsSubstituted[1]}.</BM> With some work, we can verify that both of these equations hold, so the solutions we found are correct.</Par>
			</Translation>
		},
	},
]

function getFeedback(exerciseData) {
	return {
		...getMCFeedback(exerciseData, {
			numSolutions: [
				<FeedbackTranslation shared id="0Incorrect">This is not correct. This would be the case when the discriminant <M>D = b^2 - 4ac</M> is smaller than zero.</FeedbackTranslation>,
				<FeedbackTranslation shared id="1Incorrect">That can't be true. This is only the case when the discriminant <M>D = b^2 - 4ac</M> is equal to zero.</FeedbackTranslation>,
				<FeedbackTranslation shared id="2Correct">Exactly! After all, the discriminant <M>D = b^2 - 4ac</M> is larger than zero.</FeedbackTranslation>,
				<FeedbackTranslation shared id="3Incorrect">No, this cannot be the case. A quadratic equation never has more than two solutions.</FeedbackTranslation>,
			],
		}),
		...getFieldInputFeedback(exerciseData, ['a', 'b', 'c', 'D']),
		...getFieldInputFeedback(exerciseData, {
			solutionFull: [],
		}),
		...getFieldInputListFeedback(exerciseData, ['ans1', 'ans2']),
		ans3: selectRandomIncorrect(true),
	}
}

function NumSolutionsInput() {
	const { x } = useSolution()
	return <SharedProblemTranslation id="numSolutionsInput">
		<MultipleChoice id="numSolutions" choices={[
			<>There are no possible solutions for <M>{x}</M>.</>,
			<>There is <M>1</M> solution for <M>{x}</M>.</>,
			<>There are <M>2</M> solutions for <M>{x}</M>.</>,
			<>There are <M>3</M> solutions for <M>{x}</M>.</>,
		]} />
	</SharedProblemTranslation>
}
