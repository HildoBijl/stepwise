import { type AccentName, type TextFunctionName, accentNames, textFunctionNames } from '@step-wise/math-input-value'

export type MathConstructName = 'SquareRoot' | 'Root' | 'Logarithm' | AccentName
export type MathNotation = {
	readonly textFunctions?: Partial<Record<TextFunctionName, { readonly preferred?: string, readonly aliases?: readonly string[] }>>
	readonly constructs?: Partial<Record<MathConstructName, readonly string[]>>
}

const canonicalConstructs = { SquareRoot: 'sqrt', Root: 'root', Logarithm: 'log', dot: 'dot', hat: 'hat' } as const
type Command = { kind: 'function', name: TextFunctionName } | { kind: 'construct', name: MathConstructName }
export const functionCall = /(?<!\p{L})\p{L}+(?=\()/gu
export const normalizeDecimalPoints = (text: string) => text.replace(/(?<=\d),|,(?=\d)/g, '.')

export function resolveMathNotation(notation: MathNotation = {}) {
	const commands = new Map<string, Command>()
	const preferred = new Map<TextFunctionName, string>()
	const add = (spelling: string, command: Command) => {
		if (!/^\p{L}+$/u.test(spelling)) throw new Error(`Invalid math command "${spelling}". Use letters only.`)
		const previous = commands.get(spelling)
		if (previous && (previous.kind !== command.kind || previous.name !== command.name)) throw new Error(`Ambiguous math command "${spelling}".`)
		commands.set(spelling, command)
	}
	const constructs = ['SquareRoot', 'Root', 'Logarithm', ...accentNames] as const
	for (const name of textFunctionNames) add(name, { kind: 'function', name })
	for (const name of constructs) add(canonicalConstructs[name], { kind: 'construct', name })
	for (const name of textFunctionNames) {
		const config = notation.textFunctions?.[name]
		for (const spelling of config?.aliases ?? []) add(spelling, { kind: 'function', name })
		if (config?.preferred) {
			add(config.preferred, { kind: 'function', name })
			preferred.set(name, config.preferred)
		}
	}
	for (const name of constructs) {
		for (const spelling of notation.constructs?.[name] ?? []) add(spelling, { kind: 'construct', name })
	}
	return {
		command: (spelling: string) => commands.get(spelling),
		normalize: (text: string) => normalizeDecimalPoints(text).replace(functionCall, spelling => {
			const command = commands.get(spelling)
			return command?.kind === 'function' ? command.name : spelling
		}),
		hydrate: (text: string) => text.replace(functionCall, spelling => preferred.get(spelling as TextFunctionName) ?? spelling),
		construct: (spelling: string) => {
			const command = commands.get(spelling)
			return command?.kind === 'construct' ? command.name : undefined
		},
	}
}

export type ResolvedMathNotation = ReturnType<typeof resolveMathNotation>

export const greekLetters = {
	alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
	iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π',
	rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
	Alpha: 'Α', Beta: 'Β', Gamma: 'Γ', Delta: 'Δ', Epsilon: 'Ε', Zeta: 'Ζ', Eta: 'Η', Theta: 'Θ',
	Iota: 'Ι', Kappa: 'Κ', Lambda: 'Λ', Mu: 'Μ', Nu: 'Ν', Xi: 'Ξ', Omicron: 'Ο', Pi: 'Π',
	Rho: 'Ρ', Sigma: 'Σ', Tau: 'Τ', Upsilon: 'Υ', Phi: 'Φ', Chi: 'Χ', Psi: 'Ψ', Omega: 'Ω',
} as const
