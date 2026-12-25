interface WindowOptions {
    title: string
    /** Trusted markup only: this goes straight into innerHTML. */
    html: string
    buttons: string[]
    /** Offset from the center of the screen, in pixels. */
    offset?: number
}

export interface Window95 {
    el: HTMLElement
    body: HTMLElement
    /** Resolves with the button label, or "close" for the X or Escape. */
    closed: Promise<string>
    close: (result: string) => void
}

/** Open a draggable Windows 95 style dialog. */
export function openWindow(options: WindowOptions): Window95 {
    const el = document.createElement('div')
    el.className = 'w95'
    el.setAttribute('role', 'dialog')
    el.setAttribute('aria-label', options.title)
    el.innerHTML = `
        <div class="w95-title">
            <span></span>
            <button type="button" aria-label="Close">×</button>
        </div>
        <div class="w95-body">${options.html}</div>
        <div class="w95-buttons"></div>`

    const titleBar = el.querySelector<HTMLElement>('.w95-title')!
    titleBar.querySelector('span')!.textContent = options.title

    const previousFocus = document.activeElement
    let resolve: (result: string) => void
    const closed = new Promise<string>((r) => (resolve = r))
    const close = (result: string) => {
        el.remove()
        if (previousFocus instanceof HTMLElement) previousFocus.focus()
        resolve(result)
    }

    titleBar
        .querySelector('button')!
        .addEventListener('click', () => close('close'))
    el.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') close('close')
    })
    const buttonRow = el.querySelector('.w95-buttons')!
    for (const label of options.buttons) {
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = label
        button.addEventListener('click', () => close(label))
        buttonRow.append(button)
    }

    let x = options.offset ?? 0
    let y = options.offset ?? 0
    const place = () => {
        el.style.translate = `calc(-50% + ${x}px) calc(-50% + ${y}px)`
    }
    titleBar.addEventListener('pointerdown', (event) => {
        if (event.target instanceof HTMLButtonElement) return
        titleBar.setPointerCapture(event.pointerId)
    })
    titleBar.addEventListener('pointermove', (event) => {
        if (!titleBar.hasPointerCapture(event.pointerId)) return
        x += event.movementX
        y += event.movementY
        place()
    })
    place()

    document.body.append(el)
    buttonRow.querySelector('button')?.focus({ preventScroll: true })

    return {
        el,
        body: el.querySelector<HTMLElement>('.w95-body')!,
        closed,
        close,
    }
}
