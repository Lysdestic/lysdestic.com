import { startMusic, stopMusic } from './audio'
import { hangUp } from './dialup'
import { construction, ditherImage, flames, globe, hamster, mail } from './gifs'
import { openWindow } from './window95'

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function remember(key: string, value: string): void {
    try {
        sessionStorage.setItem(key, value)
    } catch {
        // Storage blocked: 1999 lasts until the next page
    }
}

function recall(key: string): string | null {
    try {
        return sessionStorage.getItem(key)
    } catch {
        return null
    }
}

function build(className: string, html: string): HTMLElement {
    const el = document.createElement('div')
    el.className = className
    el.innerHTML = html
    return el
}

/** Swap each <i data-gif="name"> placeholder for its canvas. */
function fillGifs(el: HTMLElement): void {
    const gifs: Record<string, () => HTMLCanvasElement> = {
        construction,
        flames,
        globe,
        mail,
    }
    el.querySelectorAll<HTMLElement>('[data-gif]').forEach((slot) => {
        const make = gifs[slot.dataset.gif ?? '']
        if (make) slot.replaceWith(make())
    })
}

function hitCounter(): string {
    let hits = 1337
    try {
        hits = Number(localStorage.getItem('web1-hits') ?? 1336) + 1
        localStorage.setItem('web1-hits', String(hits))
    } catch {
        // Everyone gets to be visitor 1337
    }
    return String(hits)
        .padStart(6, '0')
        .replace(/\d/g, (digit) => `<b>${digit}</b>`)
}

/**
 * The September AOL let its users onto Usenet (1993) never ended,
 * so today is still some day in September 1993.
 */
function eternalSeptember(now = new Date()): number {
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    return Math.floor((today - Date.UTC(1993, 8, 1)) / 86_400_000) + 1
}

const marquee = (html: string, attrs = '') =>
    still
        ? `<div class="w1-marquee">${html}</div>`
        : `<marquee class="w1-marquee" ${attrs}>${html}</marquee>`

/* ------------------------------------------------------------
   Page furniture
   ------------------------------------------------------------ */
function top(): HTMLElement {
    const el = build(
        'w1-top',
        `
        <button type="button" class="w1-banner">
            <b>YOUR COMPUTER MAY NOT BE Y2K READY!!!</b>
            <span>Click here before it is TOO LATE &gt;&gt;</span>
        </button>
        <p class="w1-wordart"><span>Lysdestic's</span> <span>Homepage!!!</span></p>
        ${marquee(
            `*~*~* WeLcOmE tO mY hOmEpAgE!!! *~*~* You have reached the
            #1 source for BASS GUITAR on the entire Information Superhighway
            *~*~* Please sign my guestbook!! *~*~* No frames version coming
            soon *~*~*`,
            'scrollamount="7"',
        )}
        <i data-gif="flames"></i>`,
    )
    el.querySelector('.w1-banner')!.addEventListener('click', () => {
        openWindow({
            title: 'Y2K Compliance Wizard',
            html: `<p><big>⚠️</big> Scan complete. Your computer thinks it is
                <b>${1900 + new Date().getFullYear() - 2000}</b>.</p>
                <p>Please fill your bathtub with water and try again.</p>`,
            buttons: ['Panic', 'Ignore'],
        })
    })
    return el
}

const NAV: [string, string, string?][] = [
    ['/', 'HoMe'],
    ['/media/', 'My BaNdZ', 'HOT!'],
    ['/about/', 'AbOuT mE'],
    ['/gear/', 'BaSs StUfF'],
    ['/blog/', 'My DiArY', 'NEW!'],
    ['/contact/', 'E-mAiL mE'],
]

function sidebar(): HTMLElement {
    const here = location.pathname.replace(/\/?$/, '/')
    const links = NAV.map(
        ([href, label, badge]) => `
        <li><a href="${href}"${href === here ? ' aria-current="page"' : ''}
            aria-label="${label.toLowerCase()}">${label}</a>
            ${badge ? `<b class="w1-badge w1-blink">${badge}</b>` : ''}</li>`,
    ).join('')

    const el = build(
        'w1-side',
        `
        <i data-gif="globe"></i>
        <nav aria-label="Site"><ul>${links}</ul></nav>
        <hr>
        <p>You are visitor<br>
            <span class="w1-counter">${hitCounter()}</span><br>
            since 1/1/99</p>
        <hr>
        <div class="w1-midi">
            <p>♫ NOW PLAYING ♫</p>
            ${marquee('bassline_FINAL2.mid', 'scrollamount="3"')}
            <button type="button" data-music></button>
        </div>
        <hr>
        <a href="mailto:admin@lysdestic.com" aria-label="E-mail the webmaster">
            <i data-gif="mail"></i></a>
        <p><small>E-mail the WEBMASTER<br>(that's me!!)</small></p>
        <hr>
        <p class="w1-award">🏆<br>This site has won the<br><b>COOL SITE<br>
            OF THE DAY</b><br><small>(awarded by: me)</small></p>`,
    )

    const music = el.querySelector<HTMLButtonElement>('[data-music]')!
    let playing = recall('web1-music') !== 'off'
    const update = () => {
        music.textContent = playing ? '■ STOP' : '► PLAY'
        music.setAttribute('aria-label', playing ? 'Stop music' : 'Play music')
        if (playing) startMusic()
        else stopMusic()
    }
    music.addEventListener('click', () => {
        playing = !playing
        remember('web1-music', playing ? 'on' : 'off')
        update()
    })
    update()

    // Playing a video moves focus into its iframe: let the band have the floor
    window.addEventListener('blur', () => {
        if (!playing || document.activeElement?.tagName !== 'IFRAME') return
        playing = false
        update()
    })
    return el
}

// Newest first
const GUESTBOOK: [string, string, string][] = [
    ['Y2K_Bunker_Dan', '12/31/99', 'see u all on the other side'],
    ['~*StarGazer*~', '11/02/99', 'first!!! (is this first?)'],
    [
        'NetscapeNavigatr',
        '08/30/99',
        'this page crashed my browser. 10/10 would crash again',
    ],
    ['Mom', '05/09/99', 'Very nice honey. How do I close this'],
    [
        'xX_BaSsPlAyEr_Xx',
        '04/12/99',
        'kewl page!!! check out mine (its down right now)',
    ],
]

function homeExtras(): HTMLElement {
    const entries = GUESTBOOK.map(
        ([name, date, text]) => `
        <tr><td><b>${name}</b><br><small>${date}</small></td>
            <td>${text}</td></tr>`,
    ).join('')

    const el = build(
        'w1-extras',
        `
        <i data-gif="flames"></i>
        <div class="w1-hamsters"></div>
        <div class="w1-under">
            <i data-gif="construction"></i>
            <p><b class="w1-blink">UNDER CONSTRUCTION</b><br>
                This page is not finished yet. Check back in 1997, 1998, 1999,
                2000, 2001...</p>
            <i data-gif="construction"></i>
        </div>
        <h2>~ My GuEsTbOoK ~</h2>
        <table border="4" cellpadding="6">${entries}</table>
        <p><button type="button" class="w1-sign">Sign my guestbook!</button></p>`,
    )
    el.querySelector('.w1-hamsters')!.append(
        ...Array.from({ length: 9 }, (_, i) => hamster(i)),
    )
    el.querySelector('.w1-sign')!.addEventListener('click', () => {
        openWindow({
            title: 'guestbook.cgi',
            html: `<p><b>500 Internal Server Error</b></p>
                <p>chmod 755 guestbook.cgi and try again. The webmaster has
                been paged. On an actual pager.</p>`,
            buttons: ['OK'],
        })
    })
    return el
}

function bottom(): HTMLElement {
    const el = build(
        'w1-bottom',
        `
        <i data-gif="flames"></i>
        <div class="w1-webring">
            <b>The PDX Bass Players WebRing</b><br>
            [ <a href="#" data-ring="-1">&lt;&lt; Prev</a> |
            <a href="#" data-ring="random">Random</a> |
            <a href="#" data-ring="1">Next &gt;&gt;</a> ]<br>
            <small>(1 member and growing!)</small>
        </div>
        <div class="w1-buttons">
            <span class="w1-88 is-netscape"><b>N</b> Netscape NOW!</span>
            <span class="w1-88 is-notepad">Made with<br><b>Notepad</b></span>
            <span class="w1-88 is-ribbon"><b>🎗️</b> Free Speech Online</span>
            <span class="w1-88 is-linux">Powered by<br><b>LINUX</b></span>
            <span class="w1-88 is-y2k"><b>Y2K</b><br>COMPLIANT?</span>
            <span class="w1-88 is-html">Valid HTML<br><b>3.2</b> (probably)</span>
        </div>
        <p>Best viewed in <b>Netscape Navigator 4.0</b> at <b>800x600</b> with
            <b>256 colors</b> and your eyes closed.</p>
        <p>Last updated: <b>September ${eternalSeptember()}, 1993</b></p>`,
    )
    const pages = NAV.map(([href]) => href)
    const here = pages.indexOf(location.pathname.replace(/\/?$/, '/'))
    el.querySelectorAll<HTMLAnchorElement>('[data-ring]').forEach((link) => {
        const move = Number(link.dataset.ring)
        const others = pages.filter((_, i) => i !== here)
        const to = Number.isNaN(move)
            ? others[Math.floor(Math.random() * others.length)]
            : pages[(Math.max(here, 0) + move + pages.length) % pages.length]
        link.href = to ?? '/'
    })
    return el
}

function statusBar(): HTMLElement {
    const el = build(
        'w1-status',
        `<span aria-hidden="true"></span>
        <button type="button">Disconnect</button>`,
    )
    el.querySelector('button')!.addEventListener('click', hangUp)

    const text = el.querySelector('span')!
    const message =
        'Welcome to my homepage!!!   ...   Dont forget to bookmark this page (CTRL+D)   ...   Type +++ to hang up, my mom needs the phone   ...   '
    text.textContent = message
    if (!still) {
        let i = 0
        window.setInterval(() => {
            i = (i + 1) % message.length
            text.textContent = message.slice(i) + message.slice(0, i)
        }, 140)
    }
    return el
}

/* ------------------------------------------------------------
   Annoyances
   ------------------------------------------------------------ */
function scrollTitle(): void {
    let title = `*~* ${document.title} *~* `
    window.setInterval(() => {
        title = title.slice(1) + title.charAt(0)
        // Leading spaces get trimmed, which makes the title stutter
        document.title = title.replace(/^ /, '\u00a0')
    }, 350)
}

function sparkleCursor(): void {
    const colors = ['#ff0', '#0ff', '#f0f', '#0f0', '#fff']
    let last = 0
    document.addEventListener('pointermove', (event) => {
        if (event.timeStamp - last < 45) return
        last = event.timeStamp
        const star = document.createElement('span')
        star.className = 'w1-sparkle'
        star.textContent = Math.random() < 0.5 ? '✦' : '*'
        star.style.left = `${event.clientX + Math.random() * 16 - 4}px`
        star.style.top = `${event.clientY + Math.random() * 16}px`
        star.style.color =
            colors[Math.floor(Math.random() * colors.length)] ?? '#fff'
        document.body.append(star)
        window.setTimeout(() => star.remove(), 800)
    })
}

/** Blocks right-click exactly once, which is about how well it worked. */
function noRightClick(): void {
    document.addEventListener(
        'contextmenu',
        (event) => {
            event.preventDefault()
            openWindow({
                title: 'Microsoft Internet Explorer',
                html: `<p><big>🛑</big> <b>RIGHT CLICK IS DISABLED!!</b></p>
                    <p>All images on this page are © 1999 ME. Do NOT steal my
                    HTML!!!</p>`,
                buttons: ['Sorry'],
            })
        },
        { once: true },
    )
}

const POPUPS: [string, string, string][] = [
    [
        'CONGRATULATIONS!!!',
        `<p class="w1-winner">🎉 YOU ARE THE<br><b>1,000,000th</b><br>VISITOR!!! 🎉</p>
        <p>You have won: this window.</p>`,
        'CLAIM PRIZE',
    ],
    [
        'WAIT!!! Before you go...',
        `<p>You closed our popup. Would you like to subscribe to
        <b>more popups</b>?</p>`,
        'No',
    ],
    [
        'Are you sure?',
        '<p>This is the last one. Promise. Popup blockers get invented soon.</p>',
        'OK fine',
    ],
]

async function popups(): Promise<void> {
    if (recall('web1-popups')) return
    remember('web1-popups', 'seen')
    for (const [i, [title, html, button]] of POPUPS.entries()) {
        await openWindow({ title, html, buttons: [button], offset: i * 45 })
            .closed
    }
}

/* ------------------------------------------------------------
   Party like it's
   ------------------------------------------------------------ */
export function goBackTo1999(): void {
    if (document.querySelector('.w1-top')) return
    const main = document.querySelector('main')
    if (!main) return

    remember('web1', 'on')
    document.documentElement.classList.add('web1')
    window.scrollTo({ top: 0, behavior: 'instant' })

    // Responsive design hasn't been invented: phones get the 800px page
    document
        .querySelector('meta[name="viewport"]')
        ?.setAttribute(
            'content',
            `width=800, initial-scale=${screen.width / 800}`,
        )
    const generator = document.createElement('meta')
    generator.name = 'GENERATOR'
    generator.content = 'Microsoft FrontPage 3.0'
    document.head.append(generator)

    const footer = document.querySelector('.site-footer')
    const parts = [top(), sidebar(), bottom(), statusBar()] as const
    main.before(parts[0], parts[1])
    footer?.before(parts[2])
    document.body.append(parts[3])
    if (location.pathname === '/') main.append(homeExtras())
    fillGifs(document.body)

    document
        .querySelectorAll<HTMLImageElement>('main img')
        .forEach((img) => void ditherImage(img).catch(() => {}))

    noRightClick()
    if (!still) {
        scrollTitle()
        sparkleCursor()
        window.setTimeout(() => void popups(), 15_000)
    }
}
