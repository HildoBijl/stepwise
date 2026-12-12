import { LoadLabel } from '@step-wise/engineering-diagrams'
import { type NamedLoad, getLoadNameSubscript } from '@step-wise/engineering-mechanics'
import { M } from '@step-wise/math-display'

// Render the labels for the loads in a free body diagram input.
export function LoadLabels({ names }: { names: readonly NamedLoad[] }) {
	return names.map(({ load, name }, index) => {
		const subscript = getLoadNameSubscript(name)
		return <LoadLabel key={index} load={load}><M>{subscript ? `${name.symbol}_{${subscript}}` : name.symbol}</M></LoadLabel>
	})
}
