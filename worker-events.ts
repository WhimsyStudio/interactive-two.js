import { MixinShapeProps } from "./type";

type MainEvent = {
    /**
     * Pick pixel color in detector
     * @param pos pixel position on canvas
     * @returns 'r-g-b'
     */
    pick: (pos: { x: number, y: number }) => string;
    /**
     * Synchronize shapes on scene from displaying canvas to detector canvas 
     * @param shapes List of serialized shape data
     */
    syncShapes: (shapes: { data: MixinShapeProps[] }) => void;
}
type WorkerEvent = {
    picked: (key: string) => void;
    shapeSyncOk: () => void
}
export type { MainEvent, WorkerEvent }