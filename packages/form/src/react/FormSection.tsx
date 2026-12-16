import { type PropsWithChildren, useContext, useMemo } from 'react'

import type { FormSectionId } from '../fields/index.ts'

import { FormScopeContext } from './formScope.ts'

export type FormSectionProps = PropsWithChildren<{
	sectionId?: FormSectionId
	readOnly?: boolean
}>

// The section defines settings for multiple input fields within a form at the same time.
export function FormSection({ sectionId, readOnly = false, children }: FormSectionProps) {
	// Merge this section with a potential parent section.
	const parent = useContext(FormScopeContext)
	const effectiveReadOnly = readOnly || parent.readOnly
	const effectiveSectionId = sectionId ?? parent.sectionId

	// Define the scope and provide it through a context.
	const scope = useMemo(() => ({ readOnly: effectiveReadOnly, sectionId: effectiveSectionId }), [effectiveReadOnly, effectiveSectionId])
	return <FormScopeContext value={scope}>{children}</FormScopeContext>
}
