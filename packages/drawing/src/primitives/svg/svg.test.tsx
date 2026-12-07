// @vitest-environment jsdom

import { type ReactNode, createRef } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Line as GeometryLine, LineSegment, Rectangle as GeometryRectangle, Transformation } from '@step-wise/geometry'

import { Drawing, DrawingFigure } from '../../Drawing/index.ts'

import { Arc } from './Arc.tsx'
import { ArrowHead } from './ArrowHead.tsx'
import { BoundedLine } from './BoundedLine.tsx'
import { Circle } from './Circle.tsx'
import { Curve } from './Curve.tsx'
import { DistanceMarker } from './DistanceMarker.tsx'
import { Line } from './Line.tsx'
import { Polygon } from './Polygon.tsx'
import { Rectangle } from './Rectangle.tsx'
import { RightAngle } from './RightAngle.tsx'
import { Square } from './Square.tsx'
import { SvgGroup } from './SvgGroup.tsx'
import { SvgText } from './SvgText.tsx'

test('fits a rotated figure and renders its vertices in the same view', () => {
	const points = [[0, 0], [1, 0], [0, 1]] as const
	render(<DrawingFigure view={{ type: 'fit', contentTransform: Transformation.fromRotation(Math.PI / 4), points, maxWidth: 100 }}>
		<Polygon data-testid="rotated-polygon" positions={points} />
	</DrawingFigure>)
	const coordinates = screen.getByTestId('rotated-polygon').getAttribute('d')?.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)?.map(Number)
	expect(coordinates).toHaveLength(6)
	for (const [index, expected] of [50, 0, 100, 50, 0, 50].entries()) expect(coordinates?.[index]).toBeCloseTo(expected)
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('SVG drawing primitives', () => {
	test('accepts refs as regular React 19 props', () => {
		const circleRef = createRef<SVGCircleElement>()
		const polygonRef = createRef<SVGPathElement>()
		renderDrawing(<>
			<Circle center={[20, 30]} radius={{ pixelDistance: 5 }} ref={circleRef} />
			<Polygon positions={[[0, 0], [10, 0], [5, 10]]} ref={polygonRef} />
		</>)
		expect(circleRef.current?.tagName).toBe('circle')
		expect(polygonRef.current?.tagName).toBe('path')
	})

	test('resolves lines and polygons into SVG paths', () => {
		const { container } = renderDrawing(<>
			<Line data-testid="line" positions={[[0, 0], [10, 20]]} stroke="red" strokeWidth={4} />
			<Polygon data-testid="polygon" fill="orange" positions={[[0, 0], [10, 0], [10, 10]]} stroke="blue" strokeWidth={3} />
		</>, 'up')
		expect(screen.getByTestId('line').getAttribute('d')).toBe('M0 100 L10 80')
		expect(screen.getByTestId('line').getAttribute('stroke')).toBe('red')
		expect(screen.getByTestId('line').getAttribute('stroke-width')).toBe('4')
		expect(screen.getByTestId('polygon').getAttribute('d')).toBe('M0 100 L10 100 L10 90 Z')
		expect(screen.getByTestId('polygon').getAttribute('fill')).toBe('orange')
		expect(screen.getByTestId('polygon').getAttribute('stroke')).toBe('blue')
		expect(screen.getByTestId('line').parentElement).toBe(container.querySelector('svg'))
	})

	test('renders circles, rectangles, and squares from resolved positions and distances', () => {
		renderDrawing(<>
			<Circle center={[20, 30]} data-testid="circle" radius={{ pixelDistance: 5 }} />
			<Rectangle cornerRadius={{ pixelDistance: 2 }} corners={[[10, 20], [40, 60]]} data-testid="rectangle" />
			<Rectangle data-testid="rectangle-like" rectangle={[[12, 22], [42, 62]]} />
			<Rectangle data-testid="rectangle-instance" rectangle={new GeometryRectangle([15, 25], [45, 65])} />
			<Square center={[50, 50]} data-testid="square" side={{ pixelDistance: 20 }} />
		</>)
		expect(screen.getByTestId('circle').getAttribute('cx')).toBe('20')
		expect(screen.getByTestId('circle').getAttribute('r')).toBe('5')
		expect(screen.getByTestId('rectangle').getAttribute('width')).toBe('30')
		expect(screen.getByTestId('rectangle').getAttribute('rx')).toBe('2')
		expect(screen.getByTestId('rectangle-like').getAttribute('y')).toBe('22')
		expect(screen.getByTestId('rectangle-instance').getAttribute('height')).toBe('40')
		expect(screen.getByTestId('rectangle-instance').getAttribute('x')).toBe('15')
		expect(screen.getByTestId('square').getAttribute('x')).toBe('40')
	})

	test('renders arcs and smooth curves', () => {
		renderDrawing(<>
			<Arc data-testid="arc" radius={{ pixelDistance: 10 }} />
			<Curve data-testid="curve" positions={[[0, 0], [10, 10], [20, 0]]} />
			<Curve data-testid="curve-half" positions={[[0, 0], [10, 10], [20, 0]]} smoothing={{ ratio: 0.5 }} />
			<Curve data-testid="curve-distance" positions={[[0, 0], [10, 0], [30, 0], [40, 0]]} smoothing={{ distance: { pixelDistance: 8 } }} />
			<Curve data-testid="curve-with-shared-segment" positions={[[0, 0], [10, 10], [20, 10], [30, 0]]} />
			<Curve data-testid="through-curve" positions={[[0, 0], [10, 10], [20, 0]]} smoothing={{ mode: 'through' }} />
			<Curve data-testid="through-curve-half" positions={[[0, 0], [10, 10], [20, 0]]} smoothing={{ mode: 'through', ratio: 0.5 }} />
			<Curve data-testid="through-curve-full" positions={[[0, 0], [10, 10], [20, 0]]} smoothing={{ mode: 'through', ratio: 1 }} />
		</>)
		expect(screen.getByTestId('arc').getAttribute('d')).toBe('M10 0 A10 10 0 0 1 -10 0')
		expect(screen.getByTestId('arc').getAttribute('stroke-width')).toBe('1')
		expect(screen.getByTestId('curve').getAttribute('d')).toBe('M0 0L2 2Q10 10 18 2L20 0')
		expect(screen.getByTestId('curve-half').getAttribute('d')).toBe('M0 0L5 5Q10 10 15 5L20 0')
		expect(screen.getByTestId('curve-distance').getAttribute('d')).toBe('M0 0L2 0Q10 0 18 0L22 0Q30 0 38 0L40 0')
		expect(screen.getByTestId('curve-with-shared-segment').getAttribute('d')).toBe('M0 0L2 2Q10 10 14 10L16 10Q20 10 28 2L30 0')
		expect(screen.getByTestId('curve').getAttribute('stroke-width')).toBe('1')
		expect(screen.getByTestId('through-curve').getAttribute('d')).toContain('C')
		expect(screen.getByTestId('through-curve').getAttribute('d')).toBe('M0 0C0 0 6 10 10 10C14 10 20 0 20 0')
		expect(screen.getByTestId('through-curve-half').getAttribute('d')).toBe('M0 0C0 0 7.5 10 10 10C12.5 10 20 0 20 0')
		expect(screen.getByTestId('through-curve-full').getAttribute('d')).toBe('M0 0C0 0 5 10 10 10C15 10 20 0 20 0')
	})

	test('renders standalone and path arrowheads with shortened shafts', () => {
		const { container } = renderDrawing(<>
			<ArrowHead data-testid="standalone-arrow" direction={[0, 1]} position={[50, 50]} />
			<Line endArrow={{ 'aria-label': 'end-arrow' }} positions={[[10, 20], [90, 20]]} startArrow={{ 'aria-label': 'start-arrow' }} stroke="red" strokeWidth={3} />
			<Curve endArrow={{ 'aria-label': 'curve-arrow', size: { pixelDistance: 10 } }} positions={[[10, 50], [50, 80], [90, 50]]} />
			<Arc center={[50, 50]} endAngle={Math.PI / 2} endArrow={{ 'aria-label': 'arc-end-arrow', size: { pixelDistance: 10 } }} radius={{ pixelDistance: 20 }} startAngle={0} startArrow={{ 'aria-label': 'arc-start-arrow', size: { pixelDistance: 10 } }} stroke="green" />
		</>, 'up')

		expect(screen.getByTestId('standalone-arrow').getAttribute('transform')).toBe('translate(50 50) rotate(-90)')
		expect(screen.getByLabelText('start-arrow').getAttribute('transform')).toBe('translate(10 80) rotate(180)')
		expect(screen.getByLabelText('end-arrow').getAttribute('transform')).toBe('translate(90 80) rotate(0)')
		expect(screen.getByLabelText('start-arrow').getAttribute('fill')).toBe('red')
		expect(screen.getByLabelText('start-arrow').getAttribute('points')).toBe('0 0, -15 -7.5, -11.25 0, -15 7.5')
		expect(container.querySelector('path[stroke="red"]')?.getAttribute('d')).toBe('M21.25 80 L78.75 80')
		expect(screen.getByLabelText('curve-arrow').getAttribute('transform')).toContain('translate(90 50) rotate(')
		expect(screen.getByLabelText('arc-start-arrow').getAttribute('transform')).toBe('translate(70 50) rotate(75.67605512172942)')
		expect(screen.getByLabelText('arc-end-arrow').getAttribute('transform')).toBe('translate(50 30) rotate(-165.67605512172943)')
		expect(container.querySelector('path[stroke="green"]')?.getAttribute('d')).not.toContain('M70 50')
	})

	test('renders text and transformed groups with optional drawing-bounds clipping', () => {
		renderDrawing(<>
			<SvgGroup data-testid="unpositioned-group" />
			<SvgGroup clip data-testid="group" position={[10, 20]} rotate={Math.PI / 2} scale={2}>
				<SvgText data-testid="text" position={[5, 6]}>Text</SvgText>
			</SvgGroup>
		</>)
		expect(screen.getByTestId('unpositioned-group').getAttribute('transform')).toBe('translate(0 0) rotate(0) scale(1)')
		const group = screen.getByTestId('group')
		expect(group.getAttribute('transform')).toBe('translate(10 20) rotate(90) scale(2)')
		expect(group.parentElement?.getAttribute('clip-path')).toContain('drawing-clip')
		expect(screen.getByTestId('text').getAttribute('x')).toBe('5')
	})

	test('renders bounded lines and right-angle markers', () => {
		renderDrawing(<>
			<BoundedLine data-testid="bounded" through={[[-10, 50], [110, 50]]} />
			<BoundedLine data-testid="bounded-line" line={new GeometryLine([0, 20], [1, 0])} />
			<RightAngle data-testid="right-angle" positions={[[20, 0], [0, 0], [0, 20]]} size={{ pixelDistance: 5 }} />
		</>)
		expect(screen.getByTestId('bounded').getAttribute('d')).toBe('M0 50 L100 50')
		expect(screen.getByTestId('bounded-line').getAttribute('d')).toBe('M0 20 L100 20')
		expect(screen.getByTestId('right-angle').getAttribute('d')).toBe('M5 0 L5 5 L0 5')
	})

	test('renders a distance marker and its arrowhead definition', () => {
		const { container } = renderDrawing(<>
			<DistanceMarker data-testid="distance" positions={[[10, 10], [30, 10]]} />
			<DistanceMarker data-testid="distance-segment" lineSegment={new LineSegment([10, 20], [30, 20])} />
		</>)
		expect(screen.getByTestId('distance').style.markerStart).toContain('distance-marker')
		expect(screen.getByTestId('distance-segment').getAttribute('d')).toBe('M10 20 L30 20')
		expect(container.querySelector('defs marker')?.getAttribute('refX')).toBe('10')
		expect(container.querySelector('defs marker path')?.getAttribute('d')).toBe('M0 0 L10 5 L0 10')
		expect(container.querySelector('defs marker path')?.getAttribute('fill')).toBe('none')
	})

	test('does not render until every required position resolves', () => {
		renderDrawing(<Line positions={[[0, 0], { target: 'missing' }]} />)
		expect(document.querySelector('svg path')).toBeNull()
	})
})

function renderDrawing(children: ReactNode, yDirection: 'up' | 'down' = 'down') {
	vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 100 } as DOMRect)
	return render(<Drawing view={{ type: 'identity', width: 100, height: 100, yDirection }}>{children}</Drawing>)
}
