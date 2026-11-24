// Check if the given element contains the specified focus target.
export function containsFocusTarget(element: HTMLElement | null, target: EventTarget | null): boolean {
	const Node = element?.ownerDocument.defaultView?.Node
	return !!element && !!Node && target instanceof Node && element.contains(target)
}
