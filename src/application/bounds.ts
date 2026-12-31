export interface Bounds {
  left: number
  right: number
  top: number
  bottom: number
}

export const boundsAround = (boxes: readonly Bounds[]): Bounds => ({
  left: Math.min(...boxes.map((box) => box.left)),
  right: Math.max(...boxes.map((box) => box.right)),
  top: Math.min(...boxes.map((box) => box.top)),
  bottom: Math.max(...boxes.map((box) => box.bottom)),
})
