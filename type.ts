import { Vector } from "two.js/src/vector"
export type Vertic = {
    command?: "M" | "L" | "A" | "C" | "Z",
    controls: {
        left: { x: number, y: number },
        right: { x: number, y: number }
    },
    x: number,
    y: number,
    ax: number,
    bx: number,
    ay: number,
    by: number,
}
export type MixinShapeProps = {
    vertices: Vertic[],
    fill: string,
    stroke: string,
    linewidth: number,
    rotation: number,
    translation: { x: number, y: number },
    closed?: boolean,
    curved?: boolean,
    manual?: boolean,
    scale: number | Vector
}