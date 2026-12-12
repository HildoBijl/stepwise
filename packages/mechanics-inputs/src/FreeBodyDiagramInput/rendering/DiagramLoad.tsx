import { Force, Moment } from '@step-wise/engineering-diagrams'
import { type Load, isForce } from '@step-wise/engineering-mechanics'

// Render a load in a free body diagram input.
export function DiagramLoad({ load, color, opacity }: { load: Load, color: string, opacity?: number }) {
	return isForce(load)
		? <Force position={load.position} angle={load.angle} applicationPointAt={load.applicationPointAt} relativeMagnitude={load.relativeMagnitude} color={color} opacity={opacity} />
		: <Moment position={load.position} clockwise={load.clockwise} openingDirection={load.openingDirection} color={color} opacity={opacity} />
}
