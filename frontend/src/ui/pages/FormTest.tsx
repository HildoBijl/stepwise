import { useState } from 'react'
import { Button, Stack, Typography } from '@mui/material'

import { type IntegerInputValue, type MultipleChoiceInputValue, type MultipleChoiceSelection, MultipleChoiceType, integerInputValueAdapter, multipleChoiceInputValueAdapter } from '@step-wise/value-types'
import type { PrecisionNumber } from '@step-wise/physics-core'
import { type PrecisionNumberInputValue, PrecisionNumberType, precisionNumberInputValueAdapter } from '@step-wise/physics-value-types'
import { type FormSubmission, Form, useFieldDomainValue, useFormDomainValues, useFormSnapshot } from '@step-wise/form'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import { M } from '@step-wise/math-display'
import { isPrime } from '@step-wise/math-tools'
import { IntegerInput, MultipleChoiceInput } from '@step-wise/basic-inputs'
import { type PrecisionNumberDomainValidator, PrecisionNumberInput } from '@step-wise/physics-inputs'

type FactorInputValues = {
	firstFactor: IntegerInputValue
	secondFactor: IntegerInputValue
}

type FormTestInputValues = FactorInputValues & { operation: MultipleChoiceInputValue, precision: PrecisionNumberInputValue }
type FormTestDomainValues = Record<keyof FactorInputValues, number> & { operation: MultipleChoiceSelection, precision: PrecisionNumber }
type FormTestSubmission = FormSubmission<FormTestInputValues, FormTestDomainValues>

const operations = [
	{ name: 'Addition', calculate: (x: number, y: number) => x + y },
	{ name: 'Subtraction', calculate: (x: number, y: number) => x - y },
	{ name: 'Multiplication', calculate: (x: number, y: number) => x * y },
	{ name: 'Division', calculate: (x: number, y: number) => y === 0 ? undefined : x / y },
]
const correctOperationIndex = operations.findIndex(operation => operation.name === 'Multiplication')

function interpretInputValue(inputValue: FormTestInputValues[keyof FormTestInputValues]) {
	if (inputValue.type === PrecisionNumberType) return precisionNumberInputValueAdapter.interpret(inputValue)
	return inputValue.type === MultipleChoiceType ? multipleChoiceInputValueAdapter.interpret(inputValue) : integerInputValueAdapter.interpret(inputValue)
}

const validatePrecision: PrecisionNumberDomainValidator = ({ domainValue }) => domainValue.number > 1
	? { valid: true }
	: { valid: false, feedback: 'Enter a number greater than 1.0.' }

function validatePrime({ domainValue }: { domainValue: number }) {
	// Keep the demo responsive even when testing the largest accepted integer inputs.
	if (domainValue > 1_000_000) return { valid: false, feedback: 'Use a number no greater than 1,000,000 for this test.' } as const
	if (domainValue < 2 || !isPrime(domainValue)) return { valid: false, feedback: 'Enter a prime number.' } as const
	return { valid: true } as const
}

export function FormTest() {
	const [grading, setGrading] = useState<GradingFeedbackSnapshot>()

	return <Form<FormTestInputValues, FormTestDomainValues> interpretInputValue={interpretInputValue} onSubmit={async submission => {
		// Simulate waiting for an exercise grader.
		await new Promise(resolve => setTimeout(resolve, 1000))
		setGrading({ inputValues: submission.inputValues, feedback: getFeedback(submission) })
	}}>
		<FeedbackProvider snapshot={grading}>
			<FormTestFields />
		</FeedbackProvider>
	</Form>
}

function getFeedback({ domainValues }: FormTestSubmission): GradingFeedbackSnapshot['feedback'] {
	const { firstFactor, secondFactor, operation, precision } = domainValues
	if (typeof operation !== 'number') return {}
	const selectedOperation = operations[operation]
	if (!selectedOperation) return {}
	const firstCorrect = firstFactor % 2 === 0
	const secondCorrect = secondFactor % 3 === 0
	const precisionCorrect = precision.significantDigits === 2

	return {
		firstFactor: {
			correct: firstCorrect,
			message: firstCorrect ? <>Your input <M>x</M> is even.</> : <>Your input <M>x</M> must be even.</>,
		},
		secondFactor: {
			correct: secondCorrect,
			message: secondCorrect ? <>Your input <M>y</M> is divisible by <M>3</M>.</> : <>Your input <M>y</M> must be divisible by <M>3</M>.</>,
		},
		operation: {
			subfields: operation === correctOperationIndex
				? { [operation]: { correct: true, message: 'Yes, this is the right option.' } }
				: {
					[operation]: { correct: false, message: `No, ${selectedOperation.name.toLowerCase()} is not the right option.` },
					[correctOperationIndex]: { correct: true },
				},
		},
		precision: {
			correct: precisionCorrect,
			message: precisionCorrect ? 'Exactly two significant digits.' : 'Use exactly two significant digits.',
		},
	}
}

function FormTestFields() {
	const { isSubmitting } = useFormSnapshot()

	return <Stack direction="column" spacing={1} sx={{ alignItems: 'flex-start' }}>
		<IntegerInput fieldId="firstFactor" label="First number" prefix={<M>x=</M>} readOnly={isSubmitting} staleFeedback="keep" validateDomainValue={validatePrime} liveValidation />
		<IntegerInput fieldId="secondFactor" aria-label="Second number" prefix={<M>y=</M>} readOnly={isSubmitting} feedbackDependencies={['operation']} validateDomainValue={validatePrime} />
		<MultipleChoiceInput fieldId="operation" aria-label="Operation" choices={operations.map(operation => operation.name)} readOnly={isSubmitting} />
		<OperationResult />
		<PrecisionNumberInput fieldId="precision" label="Precision number" readOnly={isSubmitting} validateDomainValue={validatePrecision} positive />
		<PrecisionNumberResult />
		<Button type="submit" variant="contained" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Check answers'}</Button>
	</Stack>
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

function PrecisionNumberResult() {
	const value = useFieldDomainValue<PrecisionNumber>('precision')
	if (!value) return <Typography variant="body2">No precision number available.</Typography>

	try {
		return <div>
			<Typography variant="body2"><code>toString() = {value.toString()}</code></Typography>
			<Typography variant="body2"><code>toTex() = {value.toTex()}</code></Typography>
		</div>
	} catch {
		return <Typography variant="body2">The precision number could not be formatted.</Typography>
	}
}
