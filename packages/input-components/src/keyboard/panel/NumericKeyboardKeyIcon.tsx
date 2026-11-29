const arrowPath = 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z'
const arrowRotations: Readonly<Partial<Record<string, number>>> = { ArrowLeft: 0, ArrowUp: 90, ArrowRight: 180, ArrowDown: 270 }
const backspacePath = 'M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.59L17.59 17 14 13.41 10.41 17 9 15.59 12.59 12 9 8.41 10.41 7 14 10.59 17.59 7 19 8.41 15.41 12 19 15.59z'

export function NumericKeyboardKeyIcon({ keyValue }: { keyValue: string }) {
	const arrowRotation = arrowRotations[keyValue]
	return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		{arrowRotation !== undefined && <path d={arrowPath} transform={`rotate(${arrowRotation} 12 12)`} />}
		{keyValue === 'Backspace' && <path d={backspacePath} transform="translate(3 3) scale(0.75)" />}
		{keyValue === '-' && <path d="M6 12h12" strokeWidth="2" stroke="currentColor" />}
		{keyValue === 'TenPower' && <g transform="translate(12 12) scale(1.2) translate(-12 -12)">
			<circle cx="3" cy="13" r="1" />
			<text x="5" y="17" fontSize="14" fontFamily="KaTeX_Main, serif">10<tspan dy="-7" fontSize="9" fontFamily="KaTeX_Math, serif" fontStyle="italic">x</tspan></text>
		</g>}
		{keyValue.length === 1 && keyValue !== '-' && <text textAnchor="middle" x="12" y="19.4" fontSize="21" fontFamily="KaTeX_Main, Times New Roman, serif">{keyValue}</text>}
	</svg>
}
