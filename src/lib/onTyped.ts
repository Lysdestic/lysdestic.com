/** Run a callback when a word is typed anywhere outside form fields. */
export function onTyped(word: string, callback: () => void): void {
    let typed = ''

    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        if (event.key.length !== 1) return
        const target = event.target
        if (
            target instanceof HTMLElement &&
            (target.isContentEditable ||
                target.closest('input, textarea, select'))
        )
            return

        typed = (typed + event.key.toLowerCase()).slice(-word.length)
        if (typed !== word) return
        typed = ''
        callback()
    })
}
