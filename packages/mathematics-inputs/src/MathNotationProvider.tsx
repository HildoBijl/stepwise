import { type PropsWithChildren, createContext, useContext, useMemo } from 'react'

import { type MathNotation, resolveMathNotation } from './notation.ts'

const english = { locale: 'en', notation: resolveMathNotation() }
const MathNotationContext = createContext(english)

type MathNotationProviderProps = PropsWithChildren<{ locale?: string, notation?: MathNotation }>

export function MathNotationProvider({ locale = 'en', notation, children }: MathNotationProviderProps) {
	const value = useMemo(() => notation ? { locale, notation: resolveMathNotation(notation) } : english, [locale, notation])
	return <MathNotationContext value={value}>{children}</MathNotationContext>
}

export function useMathNotation() {
	return useContext(MathNotationContext)
}
