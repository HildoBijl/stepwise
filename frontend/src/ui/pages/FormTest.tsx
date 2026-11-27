import { useState } from 'react'
import { Button, Stack, Typography } from '@mui/material'

import { type IntegerInputValue, type MultipleChoiceInputValue, type MultipleChoiceSelection, MultipleChoiceType, integerInputValueAdapter, multipleChoiceInputValueAdapter } from '@step-wise/value-types'
import { Form, useFormDomainValues } from '@step-wise/form'
import { M } from '@step-wise/math-display'
import { isPrime } from '@step-wise/math-tools'
import { type IntegerGradingFeedback, type MultipleChoiceGradingFeedback, IntegerInput, MultipleChoiceInput } from '@step-wise/basic-inputs'

type FactorInputValues = {
	firstFactor: IntegerInputValue
	secondFactor: IntegerInputValue
}

type FormTestInputValues = FactorInputValues & { operation: MultipleChoiceInputValue }
type FormTestDomainValues = Record<keyof FactorInputValues, number> & { operation: MultipleChoiceSelection }
type FormTestGrades = Partial<Record<keyof FactorInputValues, IntegerGradingFeedback>> & { operation?: MultipleChoiceGradingFeedback }

const operations = [
	{ name: 'Addition', calculate: (x: number, y: number) => x + y },
	{ name: 'Subtraction', calculate: (x: number, y: number) => x - y },
	{ name: 'Multiplication', calculate: (x: number, y: number) => x * y },
	{ name: 'Division', calculate: (x: number, y: number) => y === 0 ? undefined : x / y },
]
const correctOperationIndex = operations.findIndex(operation => operation.name === 'Multiplication')

function interpretInputValue(inputValue: FormTestInputValues[keyof FormTestInputValues]) {
	return inputValue.type === MultipleChoiceType ? multipleChoiceInputValueAdapter.interpret(inputValue) : integerInputValueAdapter.interpret(inputValue)
}

function validatePrime({ domainValue }: { domainValue: number }) {
	// Keep the demo responsive even when testing the largest accepted integer inputs.
	if (domainValue > 1_000_000) return { valid: false, feedback: 'Use a number no greater than 1,000,000 for this test.' } as const
	if (domainValue < 2 || !isPrime(domainValue)) return { valid: false, feedback: 'Enter a prime number.' } as const
	return { valid: true } as const
}

export function FormTest() {
	const [grading, setGrading] = useState<FormTestGrades>({})

	return <Form<FormTestInputValues, FormTestDomainValues> interpretInputValue={interpretInputValue} onSubmit={({ domainValues, inputValues }) => {
		const { firstFactor, secondFactor, operation } = domainValues
		const selectedOperation = typeof operation === 'number' ? operations[operation] : undefined
		if (firstFactor === undefined || secondFactor === undefined || !inputValues.firstFactor || !inputValues.secondFactor) return
		if (typeof operation !== 'number' || !selectedOperation) return

		const firstCorrect = firstFactor % 2 === 0
		const secondCorrect = secondFactor % 3 === 0
		setGrading({
			firstFactor: {
				inputValue: inputValues.firstFactor,
				correct: firstCorrect,
				message: firstCorrect ? <>Your input <M>x</M> is even.</> : <>Your input <M>x</M> must be even.</>,
			},
			secondFactor: {
				inputValue: inputValues.secondFactor,
				correct: secondCorrect,
				message: secondCorrect ? <>Your input <M>y</M> is divisible by <M>3</M>.</> : <>Your input <M>y</M> must be divisible by <M>3</M>.</>,
			},
			operation: {
				inputValue: inputValues.operation,
				options: operation === correctOperationIndex
					? { [operation]: { correct: true, message: 'Yes, this is the right option.' } }
					: {
						[operation]: { correct: false, message: `No, ${selectedOperation.name.toLowerCase()} is not the right option.` },
						[correctOperationIndex]: { correct: true },
					},
			},
		})
	}}>
		<Stack direction="column" spacing={1} sx={{ alignItems: 'flex-start' }}>
			<IntegerInput fieldId="firstFactor" label="First number" prefix={<M>x=</M>} liveValidation staleFeedback="keep" validateDomainValue={validatePrime} gradingFeedback={grading.firstFactor} />
			<IntegerInput fieldId="secondFactor" aria-label="Second number" prefix={<M>y=</M>} gradingFeedback={grading.secondFactor} />
			<MultipleChoiceInput fieldId="operation" aria-label="Operation" choices={operations.map(operation => operation.name)} gradingFeedback={grading.operation} />
			<OperationResult />
			<Button type="submit" variant="contained">Check answers</Button>
		</Stack>
	</Form>
}

function OperationResult() {
	const { firstFactor, secondFactor, operation } = useFormDomainValues<FormTestDomainValues>()
	const selected = typeof operation === 'number' ? operations[operation] : undefined
	if (firstFactor === undefined || secondFactor === undefined || !selected) return null

	const value = selected.calculate(firstFactor, secondFactor)
	const result = value === undefined
		? `Cannot divide ${firstFactor} by zero.`
		: `The ${selected.name.toLowerCase()} of ${firstFactor} and ${secondFactor} is ${value}.`
	return <Typography component="output">{result}</Typography>
}
