const arrowPath = 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z'
const arrowRotations: Readonly<Partial<Record<string, number>>> = { ArrowLeft: 0, ArrowUp: 90, ArrowRight: 180, ArrowDown: 270 }
const backspacePath = 'M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.59L17.59 17 14 13.41 10.41 17 9 15.59 12.59 12 9 8.41 10.41 7 14 10.59 17.59 7 19 8.41 15.41 12 19 15.59z'
const operatorPaths: Readonly<Partial<Record<string, string>>> = {
	'+': 'M6 12h12m-6-6v12',
	'-': 'M6 12h12',
	'*': 'M8 8l8 8m0-8l-8 8',
	'/': 'M8 20l8-16',
	'^': 'M8 12l4-4 4 4',
	'_': 'M6 18h12',
	'=': 'M6 9h12m-12 6h12',
	'±': 'M6 9h12m-6-6v12M6 19h12',
}
const shiftPath = 'M12 23H8c-1 0-1 0-1-1V12H2c-1 0-1 0 0-1l9-9c1-1 1-1 2 0l9 9c1 1 1 1 0 1h-5v10c0 1 0 1-1 1z'

export function NumericKeyboardKeyIcon({ keyValue }: { keyValue: string }) {
	const arrowRotation = arrowRotations[keyValue]
	const operator = operatorPaths[keyValue]
	const bracket = keyValue === '(' || keyValue === ')'
	return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		{arrowRotation !== undefined && <path d={arrowPath} transform={`rotate(${arrowRotation} 12 12)`} />}
		{keyValue === 'Backspace' && <path d={backspacePath} transform="translate(3 3) scale(0.75)" />}
		{operator && <path d={operator} fill="none" strokeWidth="2" stroke="currentColor" />}
		{keyValue === 'TenPower' && <g transform="translate(12 12) scale(1.2) translate(-12 -12)">
			<circle cx="3" cy="13" r="1" />
			<text x="5" y="17" fontSize="14" fontFamily="KaTeX_Main, serif">10<tspan dy="-7" fontSize="9" fontFamily="KaTeX_Math, serif" fontStyle="italic">x</tspan></text>
		</g>}
		{bracket && <text textAnchor="middle" x={keyValue === '(' ? 11 : 13} y="17" fontSize="18" fontFamily="KaTeX_Main, Times New Roman, serif" fontWeight="bold">{keyValue}</text>}
		{keyValue.length === 1 && !operator && !bracket && <text textAnchor="middle" x="12" y="19.4" fontSize="21" fontFamily="KaTeX_Main, Times New Roman, serif">{keyValue}</text>}
	</svg>
}

export function KeyboardShiftIcon({ shifted }: { shifted: boolean }) {
	return <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2">
		<path d={shiftPath} transform="translate(3 3) scale(0.75)" fill={shifted ? 'currentColor' : 'none'} />
	</svg>
}

export function KeyboardTextKeyIcon({ text }: { text: string }) {
	const single = text.length === 1
	return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		<text x="12" y={single ? '20' : '18.5'} textAnchor="middle" fontSize={single ? '23.1' : '17.6'} fontFamily="KaTeX_Main, serif">{text}</text>
	</svg>
}
