import { useState } from 'react'
import { Button, Stack } from '@mui/material'

import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'
import { Form } from '@step-wise/form'
import { M } from '@step-wise/math-display'
import { isPrime } from '@step-wise/math-tools'
import { type IntegerGradingFeedback, IntegerInput } from '@step-wise/basic-inputs'

type FactorInputValues = {
	firstFactor: IntegerInputValue
	secondFactor: IntegerInputValue
}

function interpretFactors(inputValues: Partial<FactorInputValues>) {
	// Form calls the interpreter with one field at a time during validation.
	return Object.fromEntries(Object.entries(inputValues).map(([fieldId, value]) => [fieldId, integerInputValueAdapter.interpret(value)]))
}

function validatePrime({ domainValue }: { domainValue: number }) {
	// Keep the demo responsive even when testing the largest accepted integer inputs.
	if (domainValue > 1_000_000) return { valid: false, feedback: 'Use a number no greater than 1,000,000 for this test.' } as const
	if (domainValue < 2 || !isPrime(domainValue)) return { valid: false, feedback: 'Enter a prime number.' } as const
	return { valid: true } as const
}

export function FormTest() {
	const [grades, setGrades] = useState<Partial<Record<keyof FactorInputValues, IntegerGradingFeedback>>>({})

	return <Form interpretInput={interpretFactors} onSubmit={({ domainValues, inputValues }) => {
		const { firstFactor, secondFactor } = domainValues
		if (firstFactor === undefined || secondFactor === undefined || !inputValues.firstFactor || !inputValues.secondFactor) return

		const firstCorrect = firstFactor % 2 === 0
		const secondCorrect = secondFactor % 3 === 0
		setGrades({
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
		})
	}}>
		<Stack direction="column" spacing={1} sx={{ alignItems: 'flex-start' }}>
			<IntegerInput fieldId="firstFactor" label="First number" prefix={<M>x=</M>} liveValidation staleFeedback="keep" validateDomainValue={validatePrime} gradingFeedback={grades.firstFactor} />
			<IntegerInput fieldId="secondFactor" aria-label="Second number" prefix={<M>y=</M>} gradingFeedback={grades.secondFactor} />
			<Button type="submit" variant="contained">Multiply</Button>
		</Stack>
	</Form>
}
