import { type ReactNode, useMemo } from 'react'

import type { FormDomainValues, FormInputValue, FormInputValues } from '@step-wise/form'

import type { InputFieldController, InputFieldOptions } from './types.ts'
import { useInputField } from './useInputField.ts'
import { InputFieldContext } from './context.ts'

type InputFieldProps<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue,
	TInputValues extends FormInputValues,
	TDomainValues extends FormDomainValues,
> = InputFieldOptions<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues> & {
	children: ReactNode | ((field: InputFieldController<TInputState, TInputValue>) => ReactNode)
}

// Set up a context with presentation info about the field. The fieldId can be used within other hooks to retrieve further data from the form.
export function InputField<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue = unknown,
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
>({ children, ...options }: InputFieldProps<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>) {
	const field = useInputField(options)
	const { fieldId, readOnly, displayOnly, disabled, validationState, feedback } = field
	const presentation = useMemo(() => ({ fieldId, readOnly, displayOnly, disabled, validationState, feedback }), [fieldId, readOnly, displayOnly, disabled, validationState, feedback])

	return <InputFieldContext value={presentation}>
		{typeof children === 'function' ? children(field) : children}
	</InputFieldContext>
}
