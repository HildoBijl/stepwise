import { createContext, useContext } from 'react'

import type { Transformation } from '@step-wise/geometry'

import type { DrawingCoordinateSystem } from '../transforms/index.ts'

export interface DrawingContextValue {
	readonly id: string
	readonly clipPathId: string
	readonly coordinateSystem: DrawingCoordinateSystem
	readonly contentTransform?: Transformation
	readonly element: HTMLDivElement | null
	readonly svg: SVGSVGElement | null
	readonly svgDefs: SVGDefsElement | null
	readonly canvas: HTMLCanvasElement | null
	readonly htmlBehind: HTMLDivElement | null
	readonly html: HTMLDivElement | null
}

export const DrawingContext = createContext<DrawingContextValue | undefined>(undefined)

export function useDrawing(): DrawingContextValue {
	const drawing = useContext(DrawingContext)
	if (!drawing) throw new Error('Drawing context is unavailable: this hook must be used inside a Drawing.')
	return drawing
}

export function useDrawingId(): string {
	return useDrawing().id
}

export function useDrawingCoordinateSystem(): DrawingCoordinateSystem {
	return useDrawing().coordinateSystem
}
