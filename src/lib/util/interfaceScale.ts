export const INTERFACE_SCALES = [100, 110, 125]

const DEFAULT_SCALE = 100
const STORAGE_KEY = "interfaceScale"

const POPUP_WIDTH = 384
const POPUP_HEIGHT = 512
// Browsers don't allow taller extension popups
const MAX_POPUP_HEIGHT = 600

// Firefox supports CSS zoom since version 126
export const isScalingSupported = CSS.supports("zoom", "1.1")

// localStorage is synchronous, so the scale is known before the first render
// and the popup doesn't change its size while opening
export const getInterfaceScale = () => {
  const saved = Number(localStorage.getItem(STORAGE_KEY))
  return INTERFACE_SCALES.includes(saved) ? saved : DEFAULT_SCALE
}

export const applyInterfaceScale = (scale = getInterfaceScale()) => {
  if (!isScalingSupported) return
  const factor = scale / 100
  // Whole pixels on screen, a fraction would add a scrollbar to the popup
  const width = Math.floor(POPUP_WIDTH * factor)
  const height = Math.floor(Math.min(POPUP_HEIGHT * factor, MAX_POPUP_HEIGHT))

  // style.css turns the scale into zoom, popup.tsx uses the size. The size is
  // divided by the scale because zoom multiplies it back.
  const { style } = document.documentElement
  style.setProperty("--interface-scale", String(factor))
  style.setProperty("--popup-width", `${width / factor}px`)
  style.setProperty("--popup-height", `${height / factor}px`)
}

export const saveInterfaceScale = (scale: number) => {
  localStorage.setItem(STORAGE_KEY, String(scale))
  applyInterfaceScale(scale)
}
