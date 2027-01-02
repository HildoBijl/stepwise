import { type Load, isForce } from '@step-wise/engineering-mechanics'

import { Force } from './Force.tsx'
import { Moment } from './Moment.tsx'

export type DiagramLoadProps = { load: Load, color?: string, opacity?: number }

// Render a load using the corresponding force or moment component.
export function DiagramLoad({ load, color, opacity }: DiagramLoadProps) {
	return isForce(load)
		? <Force position={load.position} angle={load.angle} applicationPointAt={load.applicationPointAt} relativeMagnitude={load.relativeMagnitude} color={color} opacity={opacity} />
		: <Moment position={load.position} clockwise={load.clockwise} openingDirection={load.openingDirection} color={color} opacity={opacity} />
}
