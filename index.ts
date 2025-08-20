import Two from "two.js";
import { Path } from "two.js/src/path";
import EventDetectWorker from "./event-detect.worker?worker"
import { Provider } from "@whsy/dispatcher";
import { MainEvent, WorkerEvent } from "./worker-events";
import { MixinShapeProps } from "./type";
import cute from "./cute.png";
const detector = Provider.create<WorkerEvent, MainEvent>(new EventDetectWorker())

const stage = document.getElementById('stage') as HTMLCanvasElement;

const detectRecord: Record<string, Path> = {}

const randomColor = () => `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255},1)`

const colorKey = () => [Math.round(Math.random() * 255), Math.round(Math.random() * 255), Math.round(Math.random() * 255)]

const two = new Two({
    width: 300,
    height: 150,
    autostart: true,
    type: 'CanvasRenderer',
    domElement: stage,
})


const rect = two.makeRectangle(300 / 2, 150 / 2, 100, 50)
rect.fill = randomColor()
rect.noStroke()

rect.on('click', () => {
    rect.fill = randomColor()
})
const key = colorKey()
detectRecord[key.join('-')] = rect

const circle = two.makeCircle(50, 50, 30, 80)
circle.fill = randomColor()
circle.noStroke()

circle.on('click', () => {
    circle.fill = randomColor()
})
const key01 = colorKey()
detectRecord[key01.join('-')] = circle

const ellipse = two.makeEllipse(80, 80, 30, 40)
ellipse.fill = randomColor()
ellipse.noStroke()
const key02 = colorKey()
detectRecord[key02.join('-')] = ellipse
ellipse.on('click', () => {
    ellipse.fill = randomColor()
})

const line = two.makeLine(50, 50, 50, 120)
line.linewidth = 10
line.stroke = randomColor()
const key03 = colorKey()
detectRecord[key03.join('-')] = line
line.on('click', () => {
    line.stroke = randomColor()
})
const rounded = two.makeRoundedRectangle(40, 40, 60, 30, 10)
rounded.fill = randomColor()
const key04 = colorKey()
rounded.noStroke()
detectRecord[key04.join('-')] = rounded
rounded.on('click', () => {
    rounded.fill = randomColor()
})

const cuteSprite = two.makeSprite(cute,90,90)
cuteSprite.scale = 0.4
const key05 = colorKey()
detectRecord[key05.join('-')] = cuteSprite
cuteSprite.on('click', () => {
    cuteSprite.rotation +=0.5
})


// rect animation
let scaleDelta = 0.005;
two.bind('update', () => {
    rect.rotation += 0.001;
    if ((rect.scale as number) <= 1.0) {
        scaleDelta = 0.005;;
    } else if ((rect.scale as number) > 2.0) {
        scaleDelta = - 0.005;
    }
    (rect.scale as number) += scaleDelta
})

const syncCanvasState = () => {
    const shapes: MixinShapeProps[] = []
    for (const key in detectRecord) {
        const serialized = detectRecord[key].toObject() as MixinShapeProps
        const keySplit = key.split('-')
        serialized.rotation = detectRecord[key].rotation // !!! warning toObject() won't obtain rotation property
        serialized.stroke = `rgb(${keySplit[0]},${keySplit[1]},${keySplit[2]})`
        serialized.fill = `rgb(${keySplit[0]},${keySplit[1]},${keySplit[2]})`
        shapes.push(serialized)
    }
    detector.syncShapes({ data: shapes })

}
two.bind('update', syncCanvasState)

stage.addEventListener('click', async (ev: MouseEvent) => {
    const { clientX, clientY } = ev
    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left);
    const y = (clientY - rect.top);
    const detectKey = await detector.pick({ x, y })
    const shape = detectRecord[detectKey]
    if (shape) {
        shape.dispatchEvent('click')
    }
})
