import * as equilibrium from './equilibrium/index.ts'
import * as supportReactions from './supportReactions/index.ts'

export * from '#mechanicsTools'
export { default as freeBodyDiagramDemo } from './demo/freeBodyDiagramDemo.ts'

export const exercises = { equilibrium, supportReactions }
