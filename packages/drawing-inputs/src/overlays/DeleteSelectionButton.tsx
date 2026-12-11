import { IconButton, SvgIcon } from '@mui/material'

export function DeleteSelectionButton({ label, onDelete }: { label: string, onDelete: () => void }) {
	return <IconButton
		type="button"
		aria-label={label}
		onMouseDown={event => event.preventDefault()}
		onClick={onDelete}
		sx={{
			position: 'absolute',
			right: 8,
			bottom: 8,
			zIndex: 1,
			bgcolor: 'background.paper',
			boxShadow: 1,
			'&:hover': { bgcolor: 'action.selected' },
		}}
	>
		<SvgIcon><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12ZM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4Z" /></SvgIcon>
	</IconButton>
}
