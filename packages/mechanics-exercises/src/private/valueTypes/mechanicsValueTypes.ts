import { combineValueTypes } from '@step-wise/value-types'
import { freeBodyDiagramValueTypes } from '@step-wise/mechanics-value-types'

import { vectorValueTypes } from './vectorValueTypes.ts'

export const mechanicsValueTypes = combineValueTypes(freeBodyDiagramValueTypes, vectorValueTypes)
