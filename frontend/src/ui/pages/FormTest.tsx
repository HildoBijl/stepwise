import { Button, Stack, Typography } from '@mui/material'

import type { Equation, Expression } from '@step-wise/cas'
import { Form, useFieldDomainValue, useFieldInputValue } from '@step-wise/form'
import type { EquationInputValue, ExpressionInputValue } from '@step-wise/math-input-value'
import { EquationInput, ExpressionInput, interpretEquationInputValue, interpretExpressionInputValue } from '@step-wise/mathematics-inputs'

type MathDemoInputValues = { expression: ExpressionInputValue, equation: EquationInputValue }
type MathDemoDomainValues = { expression: Expression, equation: Equation }

export function FormTest() {
	return <Form<MathDemoInputValues, MathDemoDomainValues>
		interpretInputValue={value => value.type === 'Equation' ? interpretEquationInputValue(value) : interpretExpressionInputValue(value)}
		onSubmit={() => {}}>
		<Stack direction="column" spacing={1} sx={{ alignItems: 'flex-start' }}>
			<ExpressionInput fieldId="expression" preset="full" label="Expression" fullWidth />
			<MathResult fieldId="expression" />
			<EquationInput fieldId="equation" label="Equation" />
			<MathResult fieldId="equation" />
			<Button type="submit" variant="contained">Check answers</Button>
		</Stack>
	</Form>
}

function MathResult({ fieldId }: { fieldId: keyof MathDemoInputValues }) {
	const inputValue = useFieldInputValue<MathDemoInputValues[typeof fieldId]>(fieldId)
	const value = useFieldDomainValue<MathDemoDomainValues[typeof fieldId]>(fieldId)
	return <div>
		<Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}><code>InputValue = {JSON.stringify(inputValue)}</code></Typography>
		<Typography variant="body2"><code>toString() = {value?.toString() ?? 'Unavailable'}</code></Typography>
		<Typography variant="body2"><code>toTex() = {value?.toTex() ?? 'Unavailable'}</code></Typography>
	</div>
}

// Physics demos for the combined input test.
// import { useState } from 'react'
// import { type FormSubmission, useFormSnapshot } from '@step-wise/form'
// import { type PrecisionNumber, type Quantity, type Unit, unitsCompatible } from '@step-wise/physics-core'
// import { type PrecisionNumberInputValue, type QuantityInputValue, type UnitInputValue, PrecisionNumberType, QuantityType, precisionNumberInputValueAdapter, quantityInputValueAdapter, unitInputValueAdapter } from '@step-wise/physics-value-types'
// import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
// import { type PrecisionNumberDomainValidator, PrecisionNumberInput, QuantityInput, UnitInput } from '@step-wise/physics-inputs'
//
// type FormTestInputValues = {
// 	precision: PrecisionNumberInputValue
// 	unit: UnitInputValue
// 	quantity: QuantityInputValue
// }
// type FormTestDomainValues = { precision: PrecisionNumber, unit: Unit, quantity: Quantity }
// type FormTestSubmission = FormSubmission<FormTestInputValues, FormTestDomainValues>
//
// function interpretInputValue(inputValue: FormTestInputValues[keyof FormTestInputValues]) {
// 	if (inputValue.type === PrecisionNumberType) return precisionNumberInputValueAdapter.interpret(inputValue)
// 	if (inputValue.type === QuantityType) return quantityInputValueAdapter.interpret(inputValue)
// 	return unitInputValueAdapter.interpret(inputValue)
// }
//
// const validatePrecision: PrecisionNumberDomainValidator = ({ domainValue }) => domainValue.number > 1
// 	? { valid: true }
// 	: { valid: false, feedback: 'Enter a number greater than 1.0.' }
//
// export function FormTest() {
// 	const [grading, setGrading] = useState<GradingFeedbackSnapshot>()
//
// 	return <Form<FormTestInputValues, FormTestDomainValues> interpretInputValue={interpretInputValue} onSubmit={async submission => {
// 		// Simulate waiting for an exercise grader.
// 		await new Promise(resolve => setTimeout(resolve, 1000))
// 		setGrading({ inputValues: submission.inputValues, feedback: getFeedback(submission) })
// 	}}>
// 		<FeedbackProvider snapshot={grading}>
// 			<FormTestFields />
// 		</FeedbackProvider>
// 	</Form>
// }
//
// function FormTestFields() {
// 	const { isSubmitting } = useFormSnapshot()
// 	return <Stack direction="column" spacing={1} sx={{ alignItems: 'flex-start' }}>
// 		<PrecisionNumberInput fieldId="precision" label="Precision number" readOnly={isSubmitting} validateDomainValue={validatePrecision} />
// 		<PrecisionNumberResult />
// 		<UnitInput fieldId="unit" label="Fill in a unit here" required={false} readOnly={isSubmitting} />
// 		<UnitResult />
// 		<QuantityInput fieldId="quantity" label="Enter a quantity equal to 10 m" readOnly={isSubmitting} />
// 		<QuantityResult />
// 		<Button type="submit" variant="contained" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Check answers'}</Button>
// 	</Stack>
// }
//
// function getFeedback({ domainValues }: FormTestSubmission): GradingFeedbackSnapshot['feedback'] {
// 	const { precision, unit, quantity } = domainValues
// 	const precisionCorrect = precision.significantDigits === 2
// 	return {
// 		precision: {
// 			correct: precisionCorrect,
// 			message: precisionCorrect ? 'Exactly two significant digits.' : 'Use exactly two significant digits.',
// 		},
// 		unit: getUnitFeedback(unit),
// 		quantity: getQuantityFeedback(quantity),
// 	}
// }
//
// function getUnitFeedback({ numerator, denominator }: Unit) {
// 	if (numerator.length && denominator.length) return { correct: true, message: 'The unit has a numerator and a denominator.' }
// 	if (!numerator.length && !denominator.length) return { correct: false, message: 'The unit is missing both a numerator and a denominator.' }
// 	return { correct: false, message: numerator.length ? 'The unit is missing a denominator.' : 'The unit is missing a numerator.' }
// }
//
// function getQuantityFeedback(quantity: Quantity) {
// 	if (!unitsCompatible(quantity.unit, 'm')) return { correct: false, message: 'Use a unit of length.' }
// 	const meters = quantity.setUnit('m').number
// 	const correct = Math.abs(meters - 10) <= 0.5
// 	return { correct, message: correct ? 'This quantity is within 0.5 m of 10 m.' : 'Enter a length between 9.5 m and 10.5 m.' }
// }
//
// function PrecisionNumberResult() {
// 	const value = useFieldDomainValue<PrecisionNumber>('precision')
// 	if (!value) return <Typography variant="body2">No precision number available.</Typography>
//
// 	try {
// 		return <div>
// 			<Typography variant="body2"><code>toString() = {value.toString()}</code></Typography>
// 			<Typography variant="body2"><code>toTex() = {value.toTex()}</code></Typography>
// 		</div>
// 	} catch {
// 		return <Typography variant="body2">The precision number could not be formatted.</Typography>
// 	}
// }
//
// function UnitResult() {
// 	const unit = useFieldDomainValue<Unit>('unit')
// 	if (!unit) return <Typography variant="body2">No unit available.</Typography>
//
// 	return <div>
// 		<Typography variant="body2"><code>toString() = {unit.toString()}</code></Typography>
// 		<Typography variant="body2"><code>toTex() = {unit.toTex()}</code></Typography>
// 	</div>
// }
//
// function QuantityResult() {
// 	const quantity = useFieldDomainValue<Quantity>('quantity')
// 	if (!quantity) return <Typography variant="body2">No quantity available.</Typography>
//
// 	try {
// 		return <div>
// 			<Typography variant="body2"><code>toString() = {quantity.toString()}</code></Typography>
// 			<Typography variant="body2"><code>toTex() = {quantity.toTex()}</code></Typography>
// 		</div>
// 	} catch {
// 		return <Typography variant="body2">The quantity could not be formatted.</Typography>
// 	}
// }

// Integer and multiple-choice demos for the combined input test.
// import { type IntegerInputValue, IntegerType, integerInputValueAdapter } from '@step-wise/value-types'
// import { type MultipleChoiceInputValue, type MultipleChoiceSelection, MultipleChoiceType, multipleChoiceInputValueAdapter } from '@step-wise/value-types'
// import { useFormDomainValues } from '@step-wise/form'
// import { M } from '@step-wise/math-display'
// import { isPrime } from '@step-wise/math-tools'
// import { IntegerInput, MultipleChoiceInput } from '@step-wise/basic-inputs'
//
// type FactorInputValues = {
// 	secondFactor: IntegerInputValue
// }
//
// const operations = [
// 	{ name: 'Addition', calculate: (x: number, y: number) => x + y },
// 	{ name: 'Subtraction', calculate: (x: number, y: number) => x - y },
// 	{ name: 'Multiplication', calculate: (x: number, y: number) => x * y },
// 	{ name: 'Division', calculate: (x: number, y: number) => y === 0 ? undefined : x / y },
// ]
// const correctOperationIndex = operations.findIndex(operation => operation.name === 'Multiplication')
//
// function validatePrime({ domainValue }: { domainValue: number }) {
// 	// Keep the demo responsive even when testing the largest accepted integer inputs.
// 	if (domainValue > 1_000_000) return { valid: false, feedback: 'Use a number no greater than 1,000,000 for this test.' } as const
// 	if (domainValue < 2 || !isPrime(domainValue)) return { valid: false, feedback: 'Enter a prime number.' } as const
// 	return { valid: true } as const
// }
//
// function getBasicInputFeedback(firstFactor: number, secondFactor: number, operation: number): GradingFeedbackSnapshot['feedback'] {
// 	const selectedOperation = operations[operation]
// 	if (!selectedOperation) return {}
// 	const firstCorrect = firstFactor % 2 === 0
// 	const secondCorrect = secondFactor % 3 === 0
// 	return {
// 		firstFactor: {
// 			correct: firstCorrect,
// 			message: firstCorrect ? <>Your input <M>x</M> is even.</> : <>Your input <M>x</M> must be even.</>,
// 		},
// 		secondFactor: {
// 			correct: secondCorrect,
// 			message: secondCorrect ? <>Your input <M>y</M> is divisible by <M>3</M>.</> : <>Your input <M>y</M> must be divisible by <M>3</M>.</>,
// 		},
// 		operation: {
// 			subfields: operation === correctOperationIndex
// 				? { [operation]: { correct: true, message: 'Yes, this is the right option.' } }
// 				: {
// 					[operation]: { correct: false, message: `No, ${selectedOperation.name.toLowerCase()} is not the right option.` },
// 					[correctOperationIndex]: { correct: true },
// 				},
// 		},
// 	}
// }
//
// 		<IntegerInput fieldId="firstFactor" label="First number" prefix={<M>x=</M>} readOnly={isSubmitting} staleFeedback="keep" validateDomainValue={validatePrime} liveValidation />
// 		{/* <IntegerInput fieldId="secondFactor" aria-label="Second number" prefix={<M>y=</M>} readOnly={isSubmitting} feedbackDependencies={['operation']} validateDomainValue={validatePrime} />
// 		<MultipleChoiceInput fieldId="operation" aria-label="Operation" choices={operations.map(operation => operation.name)} readOnly={isSubmitting} />
// 		<OperationResult /> */}
//
// function OperationResult() {
// 	const { firstFactor, secondFactor, operation } = useFormDomainValues<FormTestDomainValues>()
// 	const selected = typeof operation === 'number' ? operations[operation] : undefined
// 	if (firstFactor === undefined || secondFactor === undefined || !selected) return null
//
// 	const value = selected.calculate(firstFactor, secondFactor)
// 	const result = value === undefined
// 		? `Cannot divide ${firstFactor} by zero.`
// 		: `The ${selected.name.toLowerCase()} of ${firstFactor} and ${secondFactor} is ${value}.`
// 	return <Typography component="output">{result}</Typography>
// }
