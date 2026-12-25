import { playModem, stopMusic } from './audio'
import { openWindow } from './window95'

// 555-01xx numbers are reserved for fiction
const NUMBER = '5035550199'

// [milliseconds from the start, line]
const LOG: [number, string][] = [
    [0, 'ATZ'],
    [250, 'OK'],
    [600, 'ATDT 503-555-0199'],
    [2300, 'Waiting for someone to get off the phone...'],
    [3500, 'CONNECT 28800'],
    [4500, 'Verifying username and password...'],
    [5500, 'Logged on to the Information Superhighway!'],
]
const CONNECTED_AT = 6400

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
    const log = dialog.body.querySelector('.w95-log')!
    const silence = playModem(NUMBER)

    const timers = LOG.map(([at, line]) =>
        window.setTimeout(() => log.append(`${line}\n`), at),
    )
    timers.push(
        window.setTimeout(() => dialog.close('Connected'), CONNECTED_AT),
    )

    const result = await dialog.closed
    timers.forEach((id) => window.clearTimeout(id))
    silence()
    return result === 'Connected' || result === 'Skip'
}

/** Drop the line and reload the page as the modern site. */
export function hangUp(): void {
    if (document.querySelector('.w1-no-carrier')) return
    stopMusic()
    sessionStorage.removeItem('web1')

    const terminal = document.createElement('pre')
    terminal.className = 'w1-no-carrier'
    terminal.setAttribute('role', 'status')
    terminal.textContent = '+++\nOK\nATH0\nOK\n\nNO CARRIER\n'
    document.body.append(terminal)
    window.setTimeout(() => window.location.reload(), 1600)
}
