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

function noise(
    start: number,
    length: number,
    volume: number,
    filterFreq: number,
    type: BiquadFilterType,
    out: AudioNode = audio().destination,
): void {
    const ac = audio()
    if (!noiseBuffer) {
        noiseBuffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
        const data = noiseBuffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const src = new AudioBufferSourceNode(ac, {
        buffer: noiseBuffer,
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

/** Dial tone, dialing, then the handshake. Returns a function that cuts it off. */
export function playModem(number: string): () => void {
    const ac = audio()
    void ac.resume()
    const line = new GainNode(ac, { gain: 0.12 })
    line.connect(ac.destination)

    let t = ac.currentTime + 0.05
    tone(350, t, 0.7, 0.3, 'sine', line)
    tone(440, t, 0.7, 0.3, 'sine', line)
    t += 0.75
    for (const digit of number) {
        const pair = DTMF[digit]
        if (!pair) continue
        for (const f of pair) tone(f, t, 0.08, 0.4, 'sine', line)
        t += 0.12
    }
    t += 0.4
    // Answer tone, then the two modems feel each other out
    tone(2100, t, 0.7, 0.35, 'sine', line)
    t += 0.75
    for (const f of [1200, 2400, 1200, 2250]) {
        tone(f, t, 0.16, 0.3, 'square', line)
        t += 0.17
    }
    // Bong... bong... KSSSHHHHHH
    for (const f of [420, 340]) {
        tone(f, t, 0.3, 0.6, 'triangle', line)
        tone(f * 3.02, t, 0.3, 0.2, 'sine', line)
        t += 0.32
    }
    noise(t, 0.6, 0.5, 1800, 'bandpass', line)
    tone(1800, t, 0.6, 0.12, 'sawtooth', line)
    t += 0.55
    noise(t, 1.5, 0.7, 900, 'highpass', line)

    return () => line.disconnect()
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
