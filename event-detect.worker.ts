import { Processor } from "@whsy/dispatcher";
import Two from "two.js";

import { MainEvent, WorkerEvent } from "./worker-events";
import { Anchor } from "two.js/src/anchor";
import { Vector } from "two.js/src/vector";
import { Path } from "two.js/src/path";
import { MixinShapeProps } from "./type";
// !!! Warning, this function should be optimized for adopt to different shapes
const unserializeShape = (serialized: MixinShapeProps): Path => {
    const vertices = serialized.vertices
    const anchors: Anchor[] = []
    for (const v of vertices) {
        const anchor = new Anchor(v.x, v.y, v.ax, v.ay, v.bx, v.by, v.command)
        anchor.controls = { left: new Vector(v.controls.left.x, v.controls.left.y), right: new Vector(v.controls.right.x, v.controls.right.y) }
        anchors.push(anchor)
    }
    const unserialized = new Path(anchors, serialized.closed, serialized.curved, serialized.manual)
    unserialized.fill = serialized.fill
    unserialized.stroke = serialized.stroke
    unserialized.translation = new Vector(serialized.translation.x, serialized.translation.y)
    unserialized.rotation = serialized.rotation
    unserialized.scale = serialized.scale
    unserialized.linewidth = serialized.linewidth
    return unserialized
}


const detectorCanvas = new OffscreenCanvas(300, 150)
const detectorCtx = detectorCanvas.getContext('2d', { willReadFrequently: true });

const detector = new Two({
    width: 300,
    height: 150,
    autostart: false, // only update render on demand
    type: 'CanvasRenderer',
    domElement: detectorCanvas as any // use OffScreenCanvas
})

const processor = new Processor<MainEvent, WorkerEvent>()

processor.on('syncShapes', (shapes, emit, channel) => {
    detector.clear()
    detector.update()
    for (const obj of shapes.data) {
        const shape = unserializeShape(obj)
        detector.add(shape)
        detector.update()
    }
    emit('shapeSyncOk', channel)
})

processor.on('pick', (pos, emit, channel) => {
    detector.update()
    const pixel = detectorCtx?.getImageData(pos.x, pos.y, 1, 1)
    if (pixel?.data) {
        const [r, g, b] = pixel.data
        emit('picked', `${r}-${g}-${b}`, channel)

    } else {
        emit('picked', '', channel)
    }
})