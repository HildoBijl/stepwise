export type EngineeringLoadSource = 'input' | 'external' | 'reaction' | 'section'

export interface EngineeringDiagramColors extends Record<EngineeringLoadSource, string> {
	default: string
	structural: string
	ground: string
	feedback: {
		success: string
		error: string
		warning: string
		info: string
	}
}

export const defaultEngineeringDiagramColors: EngineeringDiagramColors = Object.freeze({
	default: '#000000',
	structural: '#222222',
	ground: '#999999',
	input: '#b1a304',
	external: '#8e0b0b',
	reaction: '#043870',
	section: '#902dba',
	feedback: Object.freeze({
		success: '#0d8042',
		error: '#bd0f0f',
		warning: '#d66c00',
		info: '#044488',
	}),
})
