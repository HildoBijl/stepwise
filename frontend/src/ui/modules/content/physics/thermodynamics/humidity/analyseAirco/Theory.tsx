import { Circle, Curve, Line } from '@step-wise/drawing'
import { interpolateTable, interpolateTableInput } from '@step-wise/interpolation'
import { Quantity } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import { M } from '@step-wise/math-display'

import { useColor } from 'ui/theme'
import { Head, Par, List, Term, Emp } from 'ui/components'
import { SkillLink } from 'ui/eduTools'

import { MollierDiagram } from 'ui/modules/content/physics/thermodynamics/humidity'

const p45 = new Quantity('45%')
const p60 = new Quantity('60%')

const T1 = new Quantity('30 degC')
const T3 = new Quantity('8 degC').setDecimals(0)
const T4 = new Quantity('20 degC')
const startRH = new Quantity('80%')

const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
const startAH = startRH.setUnit('').multiply(startAHmax)
const endAH = interpolateTable(T3, maximumHumidityByTemperature)!.setSignificantDigits(2)
const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
const endRH = endAH.divide(endAHmax).setUnit('%')
const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)

export default function Component() {
	return <>
		<Par>Bij een airco is het belangrijk dat de uitgaande lucht de juiste temperatuur <Emp>en</Emp> de juiste luchtvochtigheid heeft. Hier bekijken we hoe een airco dat voor elkaar krijgt.</Par>

		<Head>Een comfortabele luchtvochtigheid</Head>
		<Par>We kennen allemaal wel situaties waarin de lucht te droog is. Denk aan een woestijn of een erg koude winterdag. Je krijgt dan last van een droge keel, wat verre van prettig is. Maar we kennen ook situaties waarin de lucht juist erg vochtig is. Denk aan een regenwoud of een vochtige badkamer. Het is in deze situaties vaak erg benauwd: je zweet verdampt niet waardoor je lichaam de warmte niet kwijt kan.</Par>
		<Par>Je merkt: als we een <Term>comfortabele omgeving</Term> willen creëren, dan is het belangrijk om de luchtvochtigheid goed af te stellen. In de praktijk is gebleken dat mensen een luchtvochtigheid van zo'n <M>{p45}</M> tot <M>{p60}</M> comfortabel vinden. Ietsje lager of hoger is nog niet zo'n probleem, maar je wilt niet te ver van dit gebied af zitten.</Par>

		<Head>Eerst koelen, dan verwarmen</Head>
		<Par>Stel, we krijgen warme lucht met hoge luchtvochtigheid binnen; bijvoorbeeld bij <M>T_(in) = {T1}</M> en <M>RV_(in) = {startRH}.</M> We willen uiteindelijk lucht met een lagere temperatuur en luchtvochtigheid afleveren; bijvoorbeeld <M>T_(uit) = {T4}</M> en <M>RV_(uit) = {endRH}.</M> Hoe kunnen we dat voor elkaar krijgen?</Par>
		<Par>Het afkoelen van de lucht kan met een koelmachine. Het lastige deel is het verlagen van de luchtvochtigheid. De truc is om de lucht eerst "te ver" af te koelen. Omdat we hierbij de maximale luchtvochtigheid voorbij gaan, zal een groot deel van het water in de lucht condenseren. Dit water (dan in vloeibare vorm) kan via een afvoerpijpje afgevoerd worden. Als er voldoende water gecondenseerd en afgevoerd is, warmen we de lucht weer op (bijvoorbeeld via een warmtewisselaar om energie te besparen) tot de gewenste temperatuur.</Par>
		<AircoProcess />
		<Par>Het bovenstaande proces kunnen we ook in een Mollier diagram weergeven. Dat ziet er uit zoals hierboven. We gaan vanaf het beginpunt (rechtsboven) verticaal naar beneden tot we de maximale luchtvochtigheid bereiken. Deze lijn volgen we, tot we uiteindelijk besluiten dat er voldoende water gecondenseerd is. Bij het verwarmen gaat de lijn weer recht omhoog.</Par>

		<Head>Een aircoproces doorrekenen: de stappen</Head>
		<Par>Als je een aircoproces door wilt rekenen, teken het proces dan altijd in een Mollier diagram. Afhankelijk van wat gegeven en gevraagd is volg je de volgende stappen.</Par>
		<List useNumbers={true}>
			<List.Item><>Teken het beginpunt in. Je kunt deze <SkillLink skillId="readMollierDiagram">opzoeken</SkillLink> via de aanvangstemperatuur en de aanvangsluchtvochtigheid.</></List.Item>
			<List.Item><>Teken het eindpunt in. Je kunt deze <SkillLink skillId="readMollierDiagram">opzoeken</SkillLink> via de eindtemperatuur en de eindluchtvochtigheid.</></List.Item>
			<List.Item><>Teken het tussenpunt in, na afloop van het koelproces. Deze ligt altijd verticaal onder het eindpunt (dus op dezelfde absolute luchtvochtigheid), en wel op de dikke lijn van maximale luchtvochtigheid.</></List.Item>
		</List>
		<Par>Als je dit hebt ingetekend, dan kun je hiermee ook verschillende andere waarden berekenen.</Par>
		<List>
			<List.Item><>De horizontale afstand tussen het beginpunt en het eindpunt zegt iets over de hoeveelheid water die gecondenseerd is. Zo zie je hoeveel water afgevoerd moet worden.</></List.Item>
			<List.Item><>De verticale afstanden tussen de punten zegt iets over de temperatuursveranderingen die optreden. Zo kun je bepalen hoeveel koelvermogen of verwarmingsvermogen nodig is.</></List.Item>
		</List>
		<Par>Hiermee kun je alle relevante eigenschappen van je airco bepalen.</Par>
	</>
}

function AircoProcess() {
	const color = useColor('primary')

	const point1: [number, number] = [startAH.number, T1.number]
	const point2: [number, number] = [startAH.number, T2.number]
	const point3: [number, number] = [endAH.number, T3.number]
	const point4: [number, number] = [endAH.number, T4.number]

	const linePoints = maximumHumidityByTemperature.inputAxes[0]!.map((T): [number, number] => [interpolateTable(T, maximumHumidityByTemperature)!.number, T.number])
	const points = [point2, ...linePoints.filter(point => point[1] < T2.number && point[1] > T3.number).reverse(), point3]

	return <MollierDiagram maxWidth={500}>
		<Line positions={[point1, point2]} style={{ stroke: color, strokeWidth: 2 }} />
		<Curve positions={points} smoothing={{ mode: 'through' }} style={{ stroke: color, strokeWidth: 2 }} />
		<Line positions={[point3, point4]} style={{ stroke: color, strokeWidth: 2 }} />
		<Line positions={[[point1[0], 0], point1, [0, point1[1]]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
		<Line positions={[[point4[0], 0], point4, [0, point4[1]]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
		<Circle center={point1} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
		<Circle center={point2} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
		<Circle center={point3} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
		<Circle center={point4} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
	</MollierDiagram>
}
