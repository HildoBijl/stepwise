import { createContext } from 'react'

import type { FormSectionId } from '../fields/index.ts'

export const FormScopeContext = createContext<{
	readOnly: boolean
	sectionId?: FormSectionId | undefined
}>({ readOnly: false })
