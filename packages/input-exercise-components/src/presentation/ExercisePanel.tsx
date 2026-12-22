import { type PropsWithChildren, type ReactNode, type Ref, useId, useLayoutEffect, useRef, useState } from 'react'
import { Box, Button, ButtonBase, Collapse, SvgIcon } from '@mui/material'
import { ArrowForward, Refresh } from '@mui/icons-material'

import { messages, useRefreshLabel } from './messages.tsx'

const rowStyle = {
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'flex-start',
	width: '100%',
	font: 'inherit',
	textAlign: 'left',
	userSelect: 'none',
} as const

const toggleStyle = {
	...rowStyle,
	overflow: 'hidden',
	'&[data-keyboard-focus] [data-exercise-panel-title]::before': {
		content: '""',
		position: 'absolute',
		top: '50%',
		left: '50%',
		width: 'calc(110% + 0.6em)',
		aspectRatio: '1',
		translate: '-50% -50%',
		borderRadius: '50%',
		zIndex: -1,
		pointerEvents: 'none',
		backgroundColor: 'currentColor',
		opacity: 0.22,
		animation: 'exercisePanelFocusIn 220ms ease-out both, exercisePanelFocusPulse 2.4s ease-in-out 220ms infinite alternate',
		'@media (prefers-reduced-motion: reduce)': { animation: 'none' },
	},
	'@keyframes exercisePanelFocusIn': {
		from: { transform: 'scale(0)' },
		to: { transform: 'scale(1)' },
	},
	'@keyframes exercisePanelFocusPulse': {
		from: { width: 'calc(110% + 0.6em)' },
		to: { width: 'calc(110% + 0.3em)' },
	},
} as const

const railStyle = {
	flex: '0 0 auto',
	borderInlineStart: '1px solid currentColor',
	marginInlineStart: 'calc(0.75rem - 1px)',
	width: 'calc(0.75rem + 0.5em)',
} as const

// A display container in which to show a part of an input exercise. 
export function ExercisePanel({ title, children, expanded = true, animateOnMount = false, onToggle, refresh, refreshing, scrollIntoView, focusToggle }: PropsWithChildren<{
	title: ReactNode
	expanded?: boolean
	animateOnMount?: boolean
	onToggle?: () => void
	refresh?: () => Promise<boolean>
	refreshing?: boolean
	scrollIntoView?: boolean
	focusToggle?: boolean
}>) {
	// Define IDs and labels for accessibility.
	const headingId = useId()
	const contentId = useId()
	const refreshLabel = useRefreshLabel()
	const [keyboardFocus, setKeyboardFocus] = useState(false)

	// Set up references for the panel and whether or not to scroll.
	const panel = useRef<HTMLDivElement>(null)
	const toggleButton = useRef<HTMLButtonElement>(null)
	const scrollWhenOpened = useRef(false)
	useLayoutEffect(() => {
		if (scrollIntoView) panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
	}, [scrollIntoView])
	useLayoutEffect(() => {
		if (focusToggle) toggleButton.current?.focus({ preventScroll: true })
	}, [focusToggle])

	// Set up a toggle function for opening/closing.
	const toggle = () => {
		scrollWhenOpened.current = !expanded
		onToggle?.()
	}

	// Set up the header for the panel.
	const heading = <>
		<SvgIcon sx={theme => ({
			flex: '0 0 auto',
			transform: onToggle && expanded ? 'rotate(90deg)' : 'none',
			transition: theme.transitions.create('transform'),
		})}>
			{onToggle ? <path d="M9 18l6-6-6-6v12z" /> : <circle cx="12" cy="12" r="4" />}
		</SvgIcon>
		<Box component="span" id={headingId} data-exercise-panel-title sx={{
			fontWeight: 'bold', marginInline: '0.2em 0.8em', position: 'relative', isolation: 'isolate',
		}}>{title}</Box>
		<Box component="span" sx={{ borderTop: '1px solid currentColor', flex: 1 }} />
	</>

	// Render the panel with the header and the contents.
	const contents = <Box ref={panel} sx={{ mb: '0.5em', scrollMarginTop: '5rem' }}>
		<Box sx={{ ...rowStyle, color: onToggle ? 'success.main' : 'text.primary' }}>
			{onToggle ? <ButtonBase ref={toggleButton} type="button" onClick={toggle} aria-expanded={expanded} aria-controls={contentId}
				data-keyboard-focus={keyboardFocus || undefined}
				onFocusVisible={() => setKeyboardFocus(true)}
				onPointerDown={() => setKeyboardFocus(false)}
				onBlur={() => setKeyboardFocus(false)}
				sx={toggleStyle}>{heading}</ButtonBase> : <Box sx={rowStyle}>{heading}</Box>}
			{refresh && <Button type="button" variant="contained" size="small" color="info" aria-label={refreshLabel} disabled={refreshing} onClick={() => void refresh()} sx={{ minWidth: 'auto', ml: '1rem', padding: '2px 4px' }}><Refresh /></Button>}
		</Box>
		<Collapse in={expanded} mountOnEnter unmountOnExit onEntered={() => {
			if (scrollWhenOpened.current) panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
			scrollWhenOpened.current = false
		}}>
			<Box id={contentId} role={onToggle ? 'region' : undefined} aria-labelledby={onToggle ? headingId : undefined} sx={{ display: 'flex' }}>
				<Box aria-hidden="true" onClick={onToggle ? toggle : undefined} sx={{ ...railStyle, color: onToggle ? 'success.main' : 'text.primary', cursor: onToggle ? 'pointer' : undefined }} />
				<Box sx={{ flex: '1 1 auto', minWidth: 0 }}>{children}</Box>
			</Box>
		</Collapse>
	</Box>

	// On reveal, animate the entire panel, including its heading and already-expanded contents.
	return animateOnMount ? <Collapse in appear>{contents}</Collapse> : contents
}

// A container for a row of exercise buttons.
export function ExerciseButtonRow({ children }: PropsWithChildren) {
	return <Box sx={{
		display: 'flex',
		flexWrap: 'wrap',
		justifyContent: 'flex-end',
		gap: '0.8rem',
		my: '0.6rem',
		'& > .MuiButton-root': { width: { xs: '100%', sm: 'auto' }, flexShrink: 0 },
	}}>
		{children}
	</Box>
}

// The next-exercise-button, shown on its own row.
export function NextExerciseButton({ start, pending, starting, buttonRef }: {
	start: () => Promise<boolean>
	pending: boolean
	starting: boolean
	buttonRef?: Ref<HTMLButtonElement>
}) {
	return <ExerciseButtonRow>
		<Button ref={buttonRef} type="button" variant="contained" endIcon={<ArrowForward />} disabled={pending} onClick={() => void start()}>
			{starting ? messages.starting : messages.next}
		</Button>
	</ExerciseButtonRow>
}
