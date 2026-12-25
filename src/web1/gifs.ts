// "Animated GIFs", drawn on tiny canvases and scaled up by CSS.
type Draw = (ctx: CanvasRenderingContext2D, frame: number) => void

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function gif(
    className: string,
    width: number,
    height: number,
    msPerFrame: number,
    draw: Draw,
): HTMLCanvasElement {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.className = `w1-gif ${className}`
    canvas.setAttribute('aria-hidden', 'true')
    const ctx = canvas.getContext('2d')
    if (!ctx) return canvas

    let frame = 0
    draw(ctx, frame)
    if (!still) {
        window.setInterval(() => {
            if (!document.hidden) draw(ctx, ++frame)
        }, msPerFrame)
    }
    return canvas
}

function drawPixels(
    ctx: CanvasRenderingContext2D,
    rows: string[],
    palette: Record<string, string>,
    left = 0,
    top = 0,
): void {
    rows.forEach((row, y) => {
        ;[...row].forEach((pixel, x) => {
            const color = palette[pixel]
            if (!color) return
            ctx.fillStyle = color
            ctx.fillRect(left + x, top + y, 1, 1)
        })
    })
}

/* Burning divider: the PlayStation Doom fire effect */
const FIRE = [
    [0, 0, 0, 0],
    [60, 8, 0, 120],
    [110, 16, 0, 200],
    [160, 32, 0, 255],
    [200, 56, 0, 255],
    [224, 88, 0, 255],
    [240, 128, 0, 255],
    [248, 168, 16, 255],
    [255, 208, 40, 255],
    [255, 240, 120, 255],
    [255, 255, 220, 255],
] as const

export function flames(): HTMLCanvasElement {
    const w = 260
    const h = 18
    const max = FIRE.length - 1
    const heat = new Float32Array(w * h)
    heat.fill(max, w * (h - 1))

    const burn = () => {
        for (let y = 0; y < h - 1; y++) {
            for (let x = 0; x < w; x++) {
                const from = (x + Math.floor(Math.random() * 3) - 1 + w) % w
                const below = heat[(y + 1) * w + from] ?? 0
                heat[y * w + x] = Math.max(0, below - Math.random() * 1.35)
            }
        }
    }
    for (let i = 0; i < h * 2; i++) burn()

    return gif('w1-flames', w, h, 90, (ctx) => {
        burn()
        const image = ctx.createImageData(w, h)
        heat.forEach((value, i) => {
            image.data.set(FIRE[Math.round(value)] ?? FIRE[0], i * 4)
        })
        ctx.putImageData(image, 0, 0)
    })
}

/* Spinning globe. 10 degrees per character, starting at 180W 90N. */
const WORLD = [
    '............#####...................',
    '..##.#######.####....#....########..',
    '.###########..##....###############.',
    '..##########.......################.',
    '....#########......##.#############.',
    '.....#######......####.############.',
    '.....######.......#..###.#########..',
    '......####.......################...',
    '.......###.......######.#.##.###....',
    '.........##......########..#..#.....',
    '..........####......#####......##...',
    '..........#####.....####........#.#.',
    '..........####......####.......####.',
    '..........###.......###........####.',
    '..........##.........#...........#.#',
    '..........#.........................',
    '....................................',
    '######..############################',
]

export function globe(): HTMLCanvasElement {
    const size = 36
    const r = size / 2 - 1
    return gif('w1-globe', size, size, 110, (ctx, frame) => {
        ctx.clearRect(0, 0, size, size)
        for (let py = 0; py < size; py++) {
            for (let px = 0; px < size; px++) {
                const x = (px - size / 2 + 0.5) / r
                const y = (py - size / 2 + 0.5) / r
                const z2 = 1 - x * x - y * y
                if (z2 < 0) continue
                const z = Math.sqrt(z2)
                const lon = Math.atan2(x, z) / (Math.PI * 2) - frame / 48
                const col = Math.floor((((lon % 1) + 1) % 1) * 36)
                const row = Math.floor((Math.asin(y) / Math.PI + 0.5) * 18)
                const land = WORLD[Math.min(row, 17)]?.[col] === '#'
                const lit = z * 0.6 - x * 0.4 - y * 0.4 > 0.25
                ctx.fillStyle = land
                    ? lit
                        ? '#33cc33'
                        : '#006600'
                    : lit
                      ? '#3366ff'
                      : '#000099'
                ctx.fillRect(px, py, 1, 1)
            }
        }
    })
}

/* Under construction */
const DIGGER = [
    [
        '....##......',
        '....##......',
        '...###......',
        '..#.###.....',
        '..#..#.#....',
        '...###..#...',
        '...#.#...#..',
        '..#...#..##.',
        '..#...#.####',
    ],
    [
        '...##.......',
        '...##....##.',
        '..####..##..',
        '..#.#.##....',
        '..#..##.....',
        '...##.#.....',
        '...#.#......',
        '..#...#..#..',
        '..#...#.####',
    ],
]

export function construction(): HTMLCanvasElement {
    return gif('w1-construction', 29, 29, 450, (ctx, frame) => {
        ctx.clearRect(0, 0, 29, 29)
        for (let y = 0; y < 29; y++) {
            for (let x = 0; x < 29; x++) {
                const d = Math.abs(x - 14) + Math.abs(y - 14)
                if (d > 14) continue
                ctx.fillStyle = d === 14 || d === 12 ? '#000' : '#fc0'
                ctx.fillRect(x, y, 1, 1)
            }
        }
        drawPixels(ctx, DIGGER[frame % 2] ?? [], { '#': '#000' }, 9, 10)
    })
}

/* You've got mail */
const MAIL = [
    [
        '................',
        '................',
        '................',
        'kkkkkkkkkkkkkkkk',
        'kkwwwwwwwwwwwwkk',
        'kwkwwwwwwwwwwkwk',
        'kwwkkwwwwwwkkwwk',
        'kwwwwkkwwkkwwwwk',
        'kwwwwwwkkwwwwwwk',
        'kwwwwwwwwwwwwwwk',
        'kwwwwwwwwwwwwwwk',
        'kkkkkkkkkkkkkkkk',
    ],
    [
        '......kkkk......',
        '....kkyyyykk....',
        '..kkyyrrrryykk..',
        'kkyyyyyyyyyyyykk',
        'kkyyrrrrrrrryykk',
        'kwkyyyyyyyyyykwk',
        'kwwkkyyyyyykkwwk',
        'kwwwwkkyykkwwwwk',
        'kwwwwwwkkwwwwwwk',
        'kwwwwwwwwwwwwwwk',
        'kwwwwwwwwwwwwwwk',
        'kkkkkkkkkkkkkkkk',
    ],
]

export function mail(): HTMLCanvasElement {
    return gif('w1-mail', 16, 12, 600, (ctx, frame) => {
        ctx.clearRect(0, 0, 16, 12)
        drawPixels(ctx, MAIL[frame % 2] ?? [], {
            k: '#336',
            w: '#fff',
            y: '#ff9',
            r: '#c00',
        })
    })
}

/* Dancing hamsters, with respect to the 1998 original */
const HAMSTER = [
    '..bb....bb....',
    '.bppbbbbppb...',
    '.bbbbbbbbbb.b.',
    '.bwkbbbbkwb.b.',
    '.bbbbkkbbbbbb.',
    'bbbwwwwwwbbb..',
    'b.bwwwwwwb....',
    'b.bwwwwwwb....',
    '..bbwwwwbb....',
    '..bbb..bbb....',
    '.ppp....pp....',
]
const HAMSTER_FLIPPED = HAMSTER.map((row) => [...row].reverse().join(''))

export function hamster(delay: number): HTMLCanvasElement {
    return gif('w1-hamster', 14, 13, 220, (ctx, frame) => {
        const beat = (frame + delay) % 4
        ctx.clearRect(0, 0, 14, 13)
        drawPixels(
            ctx,
            beat < 2 ? HAMSTER : HAMSTER_FLIPPED,
            { b: '#c84', p: '#f9b', w: '#fec', k: '#000' },
            0,
            beat % 2 === 0 ? 2 : 0,
        )
    })
}

/* Real images: shrink and dither them to the 216 web-safe colors */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export async function ditherImage(img: HTMLImageElement): Promise<void> {
    img.loading = 'eager'
    await img.decode()
    const url = new URL(img.currentSrc || img.src)
    // Real GIFs are already perfect; other sites' images can't be read back
    if (url.origin !== location.origin || url.pathname.endsWith('.gif')) return

    const w = Math.min(240, img.naturalWidth)
    const h = Math.round((w / img.naturalWidth) * img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(img, 0, 0, w, h)
    const image = ctx.getImageData(0, 0, w, h)
    const { data } = image
    for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % w
        const y = Math.floor(i / 4 / w)
        const threshold = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16
        for (let c = 0; c < 3; c++) {
            const level = Math.floor((data[i + c] ?? 0) / 51 + threshold)
            data[i + c] = Math.min(5, level) * 51
        }
        data[i + 3] = (data[i + 3] ?? 0) > 127 ? 255 : 0
    }
    ctx.putImageData(image, 0, 0)
    img.removeAttribute('srcset')
    img.src = canvas.toDataURL()
    img.classList.add('w1-loading')
}
