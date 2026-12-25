import {
    type BusyTimes,
    type ModemTimes,
    playBusy,
    playHangUp,
    playModem,
    stopMusic,
} from './audio'
import { forget, recall, remember } from './storage'
import { openWindow } from './window95'

// 555-01xx numbers are reserved for fiction
const NUMBER = '5035550199'

/** Chance that the first attempt gets a busy signal. */
const BUSY_ODDS = 1 / 8

// [milliseconds from the start, line]. `at` is when each sound starts, so
// retuning the timings in audio.ts keeps the terminal in step.
type Log = [number, string][]

const BUSY_LOG = (at: BusyTimes): Log => [
    [0, 'ATZ'],
    [250, 'OK'],
    [at.offHook, 'ATDT 503-555-0199'],
    [at.cut, 'BUSY'],
    [at.cut + 600, 'Waiting for someone to get off the phone...'],
    [at.cut + 1800, 'Redialing...'],
]
const REDIAL_AT = (at: BusyTimes) => at.cut + 2600

const LOG = (at: ModemTimes): Log => [
    [0, 'ATZ'],
    [250, 'OK'],
    [at.offHook, 'ATDT 503-555-0199'],
    [at.ringback, 'RINGING'],
    [at.data, 'CARRIER 28800'],
    [at.cut, 'CONNECT 28800'],
    [at.cut + 400, 'Verifying username and password...'],
    [at.cut + 1000, 'Logged on to the Information Superhighway!'],
]
const CONNECTED_AT = (at: ModemTimes) => at.cut + 1800

/** The line is busy now and then, but never on two dials in a row. */
function isBusy(): boolean {
    const busy = recall('web1-busy') !== 'yes' && Math.random() < BUSY_ODDS
    remember('web1-busy', busy ? 'yes' : 'no')
    return busy
}

function warnHtmlThieves(): void {
    console.log(
        `%c*~*~* STOP!!! *~*~*%c
You are viewing the SOURCE of my homepage. Do NOT steal my HTML!!!
It took me all summer and I WILL e-mail your webmaster.

(c) 1999 ME. Mom needs the phone? Type +++ to hang up.`,
        'color: #ff0; background: #00f; font: bold 20px "Comic Sans MS", cursive',
        '',
    )
}

/** Dial in. Resolves true once connected, false if the visitor cancelled. */
export async function connect(): Promise<boolean> {
    const dialog = openWindow({
        title: 'Connecting to Lysdestic Online',
        html: `
            <div class="w95-modem" aria-hidden="true">
                <span>🖥️</span><i></i><i></i><i></i><i></i><i></i><span>🌐</span>
            </div>
            <pre class="w95-log" role="log"></pre>`,
        buttons: ['Skip', 'Cancel'],
    })
    const terminal = dialog.body.querySelector('.w95-log')!
    const timers: number[] = []
    let silence = () => {}

    const print = (log: Log) => {
        for (const [at, line] of log) {
            timers.push(
                window.setTimeout(() => {
                    terminal.append(`${line}\n`)
                    terminal.scrollTop = terminal.scrollHeight
                }, at),
            )
        }
    }
    const dial = () => {
        const call = playModem(NUMBER)
        silence = call.silence
        print(LOG(call.at))
        timers.push(
            window.setTimeout(
                () => dialog.close('Connected'),
                CONNECTED_AT(call.at),
            ),
        )
    }

    if (isBusy()) {
        const call = playBusy(NUMBER)
        silence = call.silence
        print(BUSY_LOG(call.at))
        timers.push(window.setTimeout(dial, REDIAL_AT(call.at)))
    } else {
        dial()
    }

    const result = await dialog.closed
    timers.forEach((id) => window.clearTimeout(id))
    silence()

    const connected = result === 'Connected' || result === 'Skip'
    if (connected) warnHtmlThieves()
    return connected
}

/** Drop the line and reload the page as the modern site. */
export function hangUp(): void {
    if (document.querySelector('.w1-no-carrier')) return
    stopMusic()
    playHangUp()
    forget('web1')

    const terminal = document.createElement('pre')
    terminal.className = 'w1-no-carrier'
    terminal.setAttribute('role', 'status')
    terminal.textContent = '+++\nOK\nATH0\nOK\n\nNO CARRIER\n'
    document.body.append(terminal)
    window.setTimeout(() => window.location.reload(), 1600)
}
