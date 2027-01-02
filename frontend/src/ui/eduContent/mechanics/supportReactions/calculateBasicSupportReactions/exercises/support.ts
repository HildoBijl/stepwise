import { type VectorLike } from '@step-wise/geometry'
import { type Load, type LoadName, type NamedLoad, freeBodyDiagramComparisonOptions, deriveLoadNames, getLoadNameSubscript, loadsEqual } from '@step-wise/engineering-mechanics'

type LoadNamingSolution = {
	points: Record<string, VectorLike>
	externalLoad: Load
	loadNameDefinitions: LoadName[]
}

export function getNamedLoads(loads: readonly Load[] | undefined, solution: LoadNamingSolution): NamedLoad[] {
	const namedPoints = Object.entries(solution.points).map(([name, position]) => ({ name, position }))
	const predefined = [{ load: solution.externalLoad, name: solution.loadNameDefinitions[0]! }]
	return deriveLoadNames(loads ?? [], namedPoints, predefined, { predefinedLoadComparison: freeBodyDiagramComparisonOptions })
}

export function getLoadInputId(name: LoadName): string {
	return `${name.symbol}${getLoadNameSubscript(name) ?? ''}`
}

export function getUnknownNamedLoads(loads: readonly Load[] | undefined, solution: LoadNamingSolution): NamedLoad[] {
	return getNamedLoads(loads, solution).filter(({ load }) => !loadsEqual(load, solution.externalLoad, freeBodyDiagramComparisonOptions))
}
