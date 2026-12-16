import React, { useRef, forwardRef } from 'react'

import { isEmptyObject, mergeDefaults, pickFromDefaults, identity } from '@step-wise/js-utils'
import { useForwardedRef } from '@step-wise/react-utils'

import { Input, defaultInputOptions } from '../../Input'

import { addCursor, removeCursor } from './support'
import { FieldInputHull, defaultFieldInputHullOptions } from './FieldInputHull'

export const defaultFieldInputOptions = {
	// General Input field options.
	...defaultInputOptions,

	// Options for the rendering of the field hull. This also includes the handler functions.
	...defaultFieldInputHullOptions,

	// Make sure to not use the default toSO/toFO clean/functionalize, but simpler versions. 
	clean: identity,
	functionalize: identity,

	// Add extra options that allow us to determine the initialSI without having descending components (the specific input fields) worry about the structure of the FI.
	type: undefined,
	initialValue: undefined,
	initialSettings: undefined,
	initialProperties: undefined,
}

export const fieldInputTranslatedProps = ['label', 'prelabel', 'placeholder']

export const FieldInput = forwardRef((options, ref) => {
	options = mergeDefaults(options, defaultFieldInputOptions)
	const { type, initialValue, initialSettings, initialProperties, clean, functionalize } = options
	ref = useForwardedRef(ref)
	const cursorRef = useRef()

	// Process fields whose SIs contain a type and value, optionally supplemented with settings or other type-specific properties. The corresponding FI additionally has a cursor. Descendent components then only have to worry about the value.
	options.clean = FI => {
		const result = { ...FI, value: clean ? clean(FI.value, FI.settings) : FI.value }
		if (FI.settings && isEmptyObject(FI.settings))
			delete result.settings
		return removeCursor(result)
	}
	options.functionalize = SI => {
		const result = { ...SI, value: functionalize ? functionalize(SI.value, SI.settings) : SI.value }
		if (initialSettings)
			result.settings = initialSettings
		if (initialProperties)
			Object.assign(result, initialProperties)
		return addCursor(result, options.getEndCursor(result.value))
	}
	options.initialSI = { type, value: initialValue, ...initialProperties }
	if (initialSettings && !isEmptyObject(initialSettings))
		options.initialSI.settings = initialSettings

	// Set up the Input field settings.
	const inputOptions = {
		...pickFromDefaults(options, defaultInputOptions),
		contextData: { ...options.contextData, inputFieldRef: ref, cursorRef }, // Add the input field ref to the input field context so inner elements can access it.
	}

	// Render the input field and its contents.
	return <Input {...inputOptions}>
		<FieldInputHull ref={ref} {...pickFromDefaults(options, defaultFieldInputHullOptions)}>
			{options.children}
		</FieldInputHull>
	</Input>
})
