import type { PropsWithChildren } from 'react'

import { MathNotationProvider } from '@step-wise/mathematics-inputs'

import { useLanguage } from 'i18n'
import { notationByLanguage } from 'i18n/mathNotation'

export function AppMathNotation({ children }: PropsWithChildren) {
	const language = useLanguage()
	return <MathNotationProvider locale={language} notation={notationByLanguage[language]}>{children}</MathNotationProvider>
}
