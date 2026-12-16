import { pickFromDefaults } from '@step-wise/js-utils'
import { useFocusableInput } from '@step-wise/input-components'

import { useVisible } from 'ui/components'
import { useFormParameter, defaultUseFormParameterOptions, useFormPartSettings } from 'ui/form'

// useReadOnlyValue takes a given readOnly value and also checks the readOnly value provided by the FormPart status. It uses the provided value, or if that's undefined uses the FormPart value.
export function useReadOnlyValue(readOnly) {
	const { readOnly: readOnlyFromFormPart } = useFormPartSettings()
	if (readOnly !== undefined)
		return readOnly
	return readOnlyFromFormPart
}

// useFormRegistration registers the input field to the Form object.
export function useFormRegistration(options) {
	return useFormParameter(pickFromDefaults(options, defaultUseFormParameterOptions))
}

// Use the browser's focus and tab order for legacy input fields.
export function useInputFocus({ id, allowFocus, readOnly }) {
	const visible = useVisible()
	const enabled = allowFocus && !readOnly && visible
	const { focusProps, isFocused, focus, blur } = useFocusableInput({ disabled: !enabled })
	return {
		focusProps: {
			...focusProps,
			tabIndex: enabled ? focusProps.tabIndex : undefined,
			'data-legacy-input': enabled ? id : undefined,
		},
		active: enabled && isFocused,
		activateField: focus,
		deactivateField: blur,
	}
}
