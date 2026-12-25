// Everything here is synthesized: no .mid or .wav files to download.
let ctx: AudioContext | undefined

function audio(): AudioContext {
    ctx ??= new AudioContext()
    return ctx
}

function tone(
    freq: number,
    start: number,
    length: number,
    volume: number,
    type: OscillatorType = 'sine',
    out: AudioNode = audio().destination,
): void {
    const osc = new OscillatorNode(audio(), { frequency: freq, type })
    const gain = new GainNode(audio(), { gain: 0 })
    gain.gain.setValueAtTime(volume, start)
    gain.gain.setValueAtTime(volume, start + length * 0.7)
    gain.gain.linearRampToValueAtTime(0, start + length)
    osc.connect(gain).connect(out)
    osc.start(start)
    osc.stop(start + length)
}

let noiseBuffer: AudioBuffer | undefined

function whiteNoise(): AudioBuffer {
    if (!noiseBuffer) {
        const { sampleRate } = audio()
        noiseBuffer = audio().createBuffer(1, sampleRate * 2, sampleRate)
        const data = noiseBuffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    return noiseBuffer
}

function noise(
    start: number,
    length: number,
    volume: number,
    filterFreq: number,
    type: BiquadFilterType,
    out: AudioNode = audio().destination,
): void {
    const ac = audio()
    const src = new AudioBufferSourceNode(ac, {
        buffer: whiteNoise(),
        loop: true,
    })
    const filter = new BiquadFilterNode(ac, { type, frequency: filterFreq })
    const gain = new GainNode(ac, { gain: volume })
    gain.gain.setValueAtTime(volume, start)
    gain.gain.linearRampToValueAtTime(0, start + length)
    src.connect(filter).connect(gain).connect(out)
    src.start(start)
    src.stop(start + length)
}

/* ------------------------------------------------------------
   Modem
   ------------------------------------------------------------ */
/** The call in seconds, in playing order. Tune these by ear. */
const CALL = {
    offHook: 0.6, // quiet while the terminal prints ATZ and OK
    clickToDialTone: 0.15,
    dialTone: 0.9,
    digit: 0.07,
    digitGap: 0.05,
    dialToRing: 0.4,
    ringback: 1.3,
    ringToPickup: 0.3,
    pickupToAnswer: 0.35,
    answer: 1.5,
    answerToChatter: 0.1,
    chatter: [0.35, 0.3, 0.25, 0.35], // turns: caller, answerer, caller...
    chatterToProbe: 0.08,
    probe: 0.45,
}
/** The scrambled data at the end. `pitch` (Hz) is where each hiss is centered. */
const DATA = [
    { length: 0.9, pitch: 2300, volume: 0.9 },
    { length: 0.8, pitch: 1100, volume: 1.2 },
    { length: 1.4, pitch: 1700, volume: 1.4 },
]
/** When the line is busy instead. */
const BUSY = { dialToBusy: 0.6, on: 0.5, off: 0.5, repeats: 3 }

const PHASE_REVERSAL = 0.45 // seconds between flips of the answer tone
const WOBBLE = { rate: 15, depth: 0.2 }
const BAUD = 300
const FSK = { caller: [980, 1180], answerer: [1650, 1850] } as const

/** The phone line and the modem's speaker. */
const LINE = {
    low: 300, // Hz
    high: 3400,
    drive: 1.8, // distortion: 0.1 is clean, 5 is a blown speaker
    volume: 0.1,
}

const DTMF: Record<string, [number, number]> = {
    '1': [697, 1209],
    '2': [697, 1336],
    '3': [697, 1477],
    '4': [770, 1209],
    '5': [770, 1336],
    '6': [770, 1477],
    '7': [852, 1209],
    '8': [852, 1336],
    '9': [852, 1477],
    '0': [941, 1336],
}

/** Milliseconds from the start of the call to each sound. */
export interface BusyTimes {
    offHook: number
    cut: number
}
export interface ModemTimes extends BusyTimes {
    ringback: number
    data: number
}

interface Call<Times> {
    at: Times
    /** Cuts the sound off at once. */
    silence: () => void
}

// An 8th order Butterworth filter, as four biquads. Web Audio wants Q in dB.
const STEEP = [0.5098, 0.6013, 0.9, 2.5629].map((q) => 20 * Math.log10(q))

/** Everything plugged into the returned node comes out of a tiny speaker. */
function phoneLine(): { line: AudioNode; silence: () => void } {
    const ac = audio()
    void ac.resume()
    const curve = Float32Array.from(
        { length: 1025 },
        (_, i) => Math.tanh(LINE.drive * (i / 512 - 1)) / Math.tanh(LINE.drive),
    )
    const line = new WaveShaperNode(ac, { curve, oversample: '2x' })
    const speaker = new GainNode(ac, { gain: LINE.volume })

    // Filtered after the distortion, so its harmonics stay in the band too
    let end: AudioNode = line
    for (const Q of STEEP) {
        end = end
            .connect(
                new BiquadFilterNode(ac, {
                    type: 'highpass',
                    frequency: LINE.low,
                    Q,
                }),
            )
            .connect(
                new BiquadFilterNode(ac, {
                    type: 'lowpass',
                    frequency: LINE.high,
                    Q,
                }),
            )
    }
    end.connect(speaker).connect(ac.destination)
    return { line, silence: () => speaker.disconnect() }
}

/** Opens at start and shuts after length, just softly enough not to pop. */
function gate(
    start: number,
    length: number,
    volume: number,
    out: AudioNode,
): GainNode {
    const edge = 0.003
    const gain = new GainNode(audio(), { gain: 0 })
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + edge)
    gain.gain.setValueAtTime(volume, start + length - edge)
    gain.gain.linearRampToValueAtTime(0, start + length)
    gain.connect(out)
    return gain
}

/** Steady sine waves, all at once. */
function sines(
    freqs: readonly number[],
    start: number,
    length: number,
    volume: number,
    line: AudioNode,
): void {
    const out = gate(start, length, volume, line)
    for (const frequency of freqs) {
        const osc = new OscillatorNode(audio(), { frequency })
        osc.connect(out)
        osc.start(start)
        osc.stop(start + length)
    }
}

/** A relay switching: contact, then a smaller bounce. */
function click(start: number, line: AudioNode): void {
    noise(start, 0.012, 3, 1500, 'bandpass', line)
    noise(start + 0.018, 0.008, 1.5, 2200, 'bandpass', line)
}

/** Off the hook, dial tone, digits. Returns when the last digit ends. */
function dial(number: string, start: number, line: AudioNode): number {
    click(start, line)
    let t = start + CALL.clickToDialTone
    sines([350, 440], t, CALL.dialTone, 0.3, line)
    t += CALL.dialTone
    for (const digit of number) {
        const pair = DTMF[digit]
        if (!pair) continue
        t += CALL.digitGap
        sines(pair, t, CALL.digit, 0.35, line)
        t += CALL.digit
    }
    return t
}

/** 2100 Hz, wobbling and flipping its phase to switch off echo cancellers. */
function answerTone(start: number, line: AudioNode): void {
    const ac = audio()
    const end = start + CALL.answer
    const out = gate(start, CALL.answer, 0.35, line)
    const wobble = new GainNode(ac, { gain: 1 })
    const flip = new GainNode(ac, { gain: 1 })
    const osc = new OscillatorNode(ac, { frequency: 2100 })
    const lfo = new OscillatorNode(ac, { frequency: WOBBLE.rate })

    let phase = 1
    for (let t = start + PHASE_REVERSAL; t < end; t += PHASE_REVERSAL) {
        phase = -phase
        flip.gain.setValueAtTime(phase, t)
    }
    lfo.connect(new GainNode(ac, { gain: WOBBLE.depth })).connect(wobble.gain)
    osc.connect(flip).connect(wobble).connect(out)
    for (const node of [osc, lfo]) {
        node.start(start)
        node.stop(end)
    }
}

/** One modem's turn to talk: random bits, one of two pitches for each. */
function chatter(
    [zero, one]: readonly [number, number],
    start: number,
    length: number,
    line: AudioNode,
): void {
    const osc = new OscillatorNode(audio(), { frequency: one })
    for (let bit = 0; bit < length * BAUD; bit++) {
        osc.frequency.setValueAtTime(
            Math.random() < 0.5 ? zero : one,
            start + bit / BAUD,
        )
    }
    osc.connect(gate(start, length, 0.4, line))
    osc.start(start)
    osc.stop(start + length)
}

/** Every multiple of 150 Hz the line can carry, all at once. */
function probe(start: number, length: number, line: AudioNode): void {
    const step = 150
    const count = Math.floor(LINE.high / step) + 1
    const real = new Float32Array(count)
    // Random signs, or the tones would pile up into a click track
    const imag = Float32Array.from({ length: count }, (_, i) =>
        i < 2 ? 0 : Math.random() < 0.5 ? -1 : 1,
    )
    const osc = new OscillatorNode(audio(), {
        frequency: step,
        periodicWave: new PeriodicWave(audio(), { real, imag }),
    })
    osc.connect(gate(start, length, 0.8, line))
    osc.start(start)
    osc.stop(start + length)
}

/** Good scrambled data sounds just like noise, so it is noise. */
function data(
    { length, pitch, volume }: (typeof DATA)[number],
    start: number,
    line: AudioNode,
): void {
    const ac = audio()
    const src = new AudioBufferSourceNode(ac, {
        buffer: whiteNoise(),
        loop: true,
    })
    const color = new BiquadFilterNode(ac, {
        type: 'bandpass',
        frequency: pitch,
        Q: 0.8,
    })
    src.connect(color).connect(gate(start, length, volume, line))
    src.start(start)
    src.stop(start + length)
}

/** Dial, then the whole handshake. */
export function playModem(number: string): Call<ModemTimes> {
    const { line, silence } = phoneLine()
    const start = audio().currentTime + 0.05
    const ms = (t: number) => (t - start) * 1000

    const offHook = start + CALL.offHook
    let t = dial(number, offHook, line)

    t += CALL.dialToRing
    const ringback = t
    sines([440, 480], t, CALL.ringback, 0.3, line)
    t += CALL.ringback + CALL.ringToPickup
    click(t, line)

    t += CALL.pickupToAnswer
    answerTone(t, line)
    t += CALL.answer + CALL.answerToChatter

    CALL.chatter.forEach((length, i) => {
        chatter(i % 2 ? FSK.answerer : FSK.caller, t, length, line)
        t += length
    })
    t += CALL.chatterToProbe
    probe(t, CALL.probe, line)
    t += CALL.probe

    const firstData = t
    for (const section of DATA) {
        data(section, t, line)
        t += section.length
    }

    return {
        at: {
            offHook: ms(offHook),
            ringback: ms(ringback),
            data: ms(firstData),
            cut: ms(t),
        },
        silence,
    }
}

/** Dial, get the busy signal, give up. */
export function playBusy(number: string): Call<BusyTimes> {
    const { line, silence } = phoneLine()
    const start = audio().currentTime + 0.05
    const ms = (t: number) => (t - start) * 1000

    const offHook = start + CALL.offHook
    let t = dial(number, offHook, line) + BUSY.dialToBusy
    for (let i = 0; i < BUSY.repeats; i++) {
        sines([480, 620], t, BUSY.on, 0.3, line)
        t += BUSY.on + BUSY.off
    }
    click(t, line)
    return { at: { offHook: ms(offHook), cut: ms(t) }, silence }
}

/** The receiver going down. */
export function playHangUp(): void {
    click(audio().currentTime + 0.02, phoneLine().line)
}

/* ------------------------------------------------------------
   Background "MIDI". An original tune, eighth notes, 0 = rest.
   ------------------------------------------------------------ */
// prettier-ignore
const LEAD = [
    76, 0, 79, 76, 0, 74, 72, 0,    74, 0, 74, 71, 0, 67, 71, 0,
    72, 0, 76, 72, 0, 69, 72, 74,   77, 76, 0, 72, 69, 0, 72, 0,
    76, 0, 79, 84, 0, 79, 76, 0,    83, 0, 79, 74, 0, 79, 83, 0,
    81, 0, 77, 72, 0, 77, 81, 79,   79, 77, 74, 71, 74, 77, 79, 0,
]
const BASS_ROOTS = [36, 43, 45, 41, 36, 43, 41, 43]
// It's a bass player's homepage, so the bass is the loudest thing in the mix
const BASS_LINE = [0, 12, 7, 12, 0, 7, 9, 12]
const STEP = 60 / 152 / 2

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

let timer: number | undefined
let master: GainNode | undefined
let step = 0
let next = 0

function schedule(): void {
    const ac = audio()
    if (!master) return
    while (next < ac.currentTime + 0.25) {
        const beat = step % 8
        const lead = LEAD[step % LEAD.length] ?? 0
        const root = BASS_ROOTS[Math.floor(step / 8) % BASS_ROOTS.length] ?? 36
        if (lead) tone(hz(lead), next, STEP * 0.9, 0.16, 'square', master)
        tone(
            hz(root + (BASS_LINE[beat] ?? 0)),
            next,
            STEP * 0.85,
            0.6,
            'triangle',
            master,
        )
        if (beat % 4 === 0) tone(60, next, 0.09, 0.7, 'sine', master)
        if (beat % 4 === 2) noise(next, 0.1, 0.25, 1500, 'highpass', master)
        noise(next, 0.03, 0.1, 7000, 'highpass', master)
        next += STEP
        step++
    }
}

export function startMusic(): void {
    if (timer !== undefined) return
    const ac = audio()
    void ac.resume()
    master = new GainNode(ac, { gain: 0.11 })
    master.connect(ac.destination)
    next = ac.currentTime + 0.1
    timer = window.setInterval(schedule, 60)
}

export function stopMusic(): void {
    window.clearInterval(timer)
    timer = undefined
    master?.disconnect()
    master = undefined
}

// Browsers block sound on a new page until the visitor interacts with it
for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, () => {
        if (timer !== undefined) void ctx?.resume()
    })
}
document.addEventListener('visibilitychange', () => {
    if (timer === undefined) return
    void (document.hidden ? ctx?.suspend() : ctx?.resume())
})
