/** Elementos HTML de rótulos, posicionados a cada quadro pelo LabelProjector. */
export const labelElements = new Map<string, HTMLElement>()

export function registerLabel(key: string, el: HTMLElement | null) {
  if (el) labelElements.set(key, el)
  else labelElements.delete(key)
}
