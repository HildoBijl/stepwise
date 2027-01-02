import { demoModulePresentation } from './demo.ts'
import { mathematicsModulePresentation } from './mathematics.ts'
import { mechanicsModulePresentation } from './mechanics.ts'
import { physicsModulePresentation } from './physics.ts'

export const modulePresentation = {
	...demoModulePresentation,
	...mathematicsModulePresentation,
	...mechanicsModulePresentation,
	...physicsModulePresentation,
}
