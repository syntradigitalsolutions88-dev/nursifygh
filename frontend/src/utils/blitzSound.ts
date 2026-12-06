let sharedAudioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
    try {
        const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return null
        if (!sharedAudioCtx) {
            sharedAudioCtx = new AudioCtx()
        }
        if (sharedAudioCtx.state === "suspended") {
            sharedAudioCtx.resume().catch(() => {})
        }
        return sharedAudioCtx
    } catch {
        return null
    }
}

export function unlockBlitzAudio(): void {
    const ctx = getAudioContext()
    if (!ctx) return
    try {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        gain.gain.value = 0.0001
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.01)
    } catch {
        // Ignore
    }
}

export function playBlitzTone(freq: number, duration = 0.12, type: OscillatorType = "sine"): void {
    const ctx = getAudioContext()
    if (!ctx) return
    try {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = type
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.09, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + duration)
    } catch {
        // Ignore
    }
}

export function playChallengeFanfare(): void {
    const notes = [587.33, 783.99, 1046.5] // D5 -> G5 -> C6
    notes.forEach((freq, idx) => {
        window.setTimeout(() => {
            playBlitzTone(freq, idx === notes.length - 1 ? 0.28 : 0.14, "triangle")
        }, idx * 130)
    })
    try {
        navigator.vibrate?.([180, 90, 240])
    } catch {
        // Ignore on unsupported devices
    }
}

export function playMatchStartFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 -> E5 -> G5 -> C6
    notes.forEach((freq, idx) => {
        window.setTimeout(() => {
            playBlitzTone(freq, 0.14, "sine")
        }, idx * 95)
    })
    try {
        navigator.vibrate?.([120, 60, 180])
    } catch {
        // Ignore
    }
}

export function requestBlitzBrowserNotifications(): void {
    try {
        if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().catch(() => {})
        }
    } catch {
        // Ignore
    }
}

export function triggerBackgroundChallengeAlert(title: string, body: string): void {
    const originalTitle = document.title
    let flips = 0
    const titleTimer = window.setInterval(() => {
        flips += 1
        document.title = flips % 2 === 1 ? `🔴 ${title}` : originalTitle
        if (!document.hidden || flips >= 12) {
            window.clearInterval(titleTimer)
            document.title = originalTitle
        }
    }, 900)

    try {
        if (document.hidden && "Notification" in window && Notification.permission === "granted") {
            const notif = new Notification(title, {
                body,
                tag: "nursify-1v1-challenge",
            })
            notif.onclick = () => {
                window.focus()
                notif.close()
            }
        }
    } catch {
        // Ignore
    }
}
