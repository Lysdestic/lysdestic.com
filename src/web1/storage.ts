// sessionStorage that shrugs when the browser blocks it.
export function remember(key: string, value: string): void {
    try {
        sessionStorage.setItem(key, value)
    } catch {
        // Storage blocked: 1999 lasts until the next page
    }
}

export function recall(key: string): string | null {
    try {
        return sessionStorage.getItem(key)
    } catch {
        return null
    }
}

export function forget(key: string): void {
    try {
        sessionStorage.removeItem(key)
    } catch {
        // Storage blocked: there was nothing to forget
    }
}
