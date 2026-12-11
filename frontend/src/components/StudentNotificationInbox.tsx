import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/client"
import { getNotifications, markRead } from "../api/notifications"

export interface StoredNotification {
    id: string
    rawId?: string
    source?: "broadcast" | "personal" | "system"
    title: string
    message: string
    category: "announcement" | "study" | "system"
    actionUrl?: string
    actionLabel?: string
    createdAt: string
    read: boolean
    kept: boolean
}

const STORAGE_KEY = "nursify_student_stored_notifications_v1"
const REMOVED_KEY = "nursify_student_removed_notifications_v1"
const DISMISSED_BANNER_KEY = "nursify_dismissed_announcement_banner_v1"

const DEFAULT_NOTIFICATIONS: StoredNotification[] = [
    {
        id: "welcome-inbox-1",
        source: "system",
        title: "Welcome to Your NursifyGH Message Inbox",
        message:
            "All platform announcements, exam updates, and study reminders are stored here automatically. Leave important messages in your inbox or remove any message whenever you want.",
        category: "system",
        createdAt: "Pinned",
        read: false,
        kept: true,
    },
]

function loadStoredItems(): StoredNotification[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
            const parsed = JSON.parse(raw)
            if (Array.isArray(parsed) && parsed.length > 0) return parsed
        }
    } catch {
        // ignore parse errors
    }
    return DEFAULT_NOTIFICATIONS
}

function loadRemovedIds(): string[] {
    try {
        const raw = localStorage.getItem(REMOVED_KEY)
        if (raw) {
            const parsed = JSON.parse(raw)
            if (Array.isArray(parsed)) return parsed.map(String)
        }
    } catch {
        // ignore parse errors
    }
    return []
}

function saveRemovedIds(ids: string[]) {
    try {
        localStorage.setItem(REMOVED_KEY, JSON.stringify(ids.slice(-200)))
    } catch {
        // ignore storage errors
    }
}

function formatShortDate(iso?: string): string {
    if (!iso) return "New"
    const dt = new Date(iso)
    if (Number.isNaN(dt.getTime())) return "New"
    return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

function classifyActionUrl(url?: string): { kind: "internal" | "external"; href: string } | null {
    const clean = (url || "").trim()
    if (!clean) return null
    if (clean.startsWith("/") && !clean.startsWith("//")) {
        return { kind: "internal", href: clean }
    }
    if (/^https?:\/\//i.test(clean)) {
        return { kind: "external", href: clean }
    }
    return null
}

export default function StudentNotificationInbox() {
    const containerRef = useRef<HTMLElement | null>(null)
    const [items, setItems] = useState<StoredNotification[]>(loadStoredItems)
    const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false)
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [filter, setFilter] = useState<"all" | "unread" | "kept">("all")
    const [bannerText, setBannerText] = useState<string>("")
    const [dismissedBanner, setDismissedBanner] = useState<string>(() => {
        try {
            return localStorage.getItem(DISMISSED_BANNER_KEY) || ""
        } catch {
            return ""
        }
    })

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
            // ignore storage errors
        }
    }, [items])

    useEffect(() => {
        let cancelled = false

        async function syncBanner() {
            try {
                const { data } = await api.get<{ announcement_banner?: string }>("/academics/tp-control/")
                const text = String(data?.announcement_banner || "").trim()
                if (!cancelled) setBannerText(text)
            } catch {
                // fail silently if config endpoint is unreachable
            }
        }

        async function syncNotifications() {
            try {
                const feed = await getNotifications()
                if (cancelled) return
                const removedSet = new Set(loadRemovedIds())
                const incoming: StoredNotification[] = []

                for (const b of feed?.broadcasts || []) {
                    const sid = `bc-${b.id}`
                    if (removedSet.has(sid)) continue
                    incoming.push({
                        id: sid,
                        rawId: String(b.id),
                        source: "broadcast",
                        title: String(b.title || "Platform Announcement"),
                        message: String(b.message || ""),
                        category: "announcement",
                        actionUrl: b.action_url || "",
                        actionLabel: b.action_label || "",
                        createdAt: formatShortDate(b.created_at),
                        read: false,
                        kept: false,
                    })
                }

                for (const p of feed?.personal || []) {
                    const sid = `usr-${p.id}`
                    if (removedSet.has(sid)) continue
                    incoming.push({
                        id: sid,
                        rawId: String(p.id),
                        source: "personal",
                        title: String(p.title || "Personal Notice"),
                        message: String(p.message || ""),
                        category: "study",
                        actionUrl: p.action_url || "",
                        actionLabel: p.action_label || "",
                        createdAt: formatShortDate(p.created_at),
                        read: Boolean(p.is_read),
                        kept: false,
                    })
                }

                if (incoming.length === 0) return

                setItems((prev) => {
                    const existingIds = new Set(prev.map((x) => x.id))
                    const fresh = incoming.filter((x) => !existingIds.has(x.id))
                    return fresh.length > 0 ? [...fresh, ...prev] : prev
                })
            } catch {
                // keep locally stored notifications available offline
            }
        }

        syncBanner()
        syncNotifications()

        const onRefresh = () => {
            syncNotifications()
        }
        window.addEventListener("nursify:broadcasts-updated", onRefresh)

        return () => {
            cancelled = true
            window.removeEventListener("nursify:broadcasts-updated", onRefresh)
        }
    }, [])

    function handleDismissBanner() {
        setDismissedBanner(bannerText)
        try {
            localStorage.setItem(DISMISSED_BANNER_KEY, bannerText)
        } catch {
            // ignore storage errors
        }
    }

    function markPersonalReadIfNeeded(item?: StoredNotification) {
        if (item?.source === "personal" && item.rawId && !item.read) {
            markRead(item.rawId).catch(() => {})
        }
    }

    function handleLeaveInInbox(id: string) {
        const target = items.find((i) => i.id === id)
        markPersonalReadIfNeeded(target)
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, read: true, kept: true } : item
            )
        )
    }

    function handleToggleOpenMessage(id: string) {
        const target = items.find((i) => i.id === id)
        markPersonalReadIfNeeded(target)
        setExpandedId((prev) => (prev === id ? null : id))
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, read: true } : item))
        )
    }

    function handleRemove(id: string) {
        const target = items.find((i) => i.id === id)
        markPersonalReadIfNeeded(target)
        if (target?.source === "broadcast" || target?.source === "personal") {
            const nextRemoved = Array.from(new Set([...loadRemovedIds(), id]))
            saveRemovedIds(nextRemoved)
        }
        setItems((prev) => prev.filter((item) => item.id !== id))
        if (expandedId === id) setExpandedId(null)
    }

    const showBanner = Boolean(bannerText) && dismissedBanner !== bannerText
    const unreadCount = items.filter((i) => !i.read).length
    const latestItem = items[0]
    const visibleItems = items.filter((i) => {
        if (filter === "unread") return !i.read
        if (filter === "kept") return i.kept
        return true
    })

    return (
        <>
            {showBanner && (
                <div
                    role="status"
                    className="rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 px-4 py-2.5 flex items-start justify-between gap-3 shadow-2xs"
                >
                    <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-sm leading-5 shrink-0" aria-hidden="true">
                            📢
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-100 leading-snug">
                            {bannerText}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleDismissBanner}
                        className="shrink-0 rounded-md border border-amber-300/80 dark:border-amber-700 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <section
                ref={containerRef}
                aria-label="Message Inbox"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden"
            >
                <button
                    type="button"
                    onClick={() => setIsInboxOpen((prev) => !prev)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/70 transition-colors"
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-bold">
                            🔔
                        </span>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                    Messages ({items.length})
                                </span>
                                {unreadCount > 0 && (
                                    <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {latestItem
                                    ? latestItem.title
                                    : "No stored messages right now"}
                            </p>
                        </div>
                    </div>

                    <span className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {isInboxOpen ? "Hide" : "Open"}
                    </span>
                </button>

                {isInboxOpen && (
                    <div className="border-t border-slate-100 dark:border-slate-800 p-3 space-y-2.5 bg-slate-50/40 dark:bg-slate-950/40">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                                {(["all", "unread", "kept"] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setFilter(tab)}
                                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize transition-colors ${
                                            filter === tab
                                                ? "bg-slate-900 dark:bg-brand-600 text-white"
                                                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                                        }`}
                                    >
                                        {tab === "kept" ? "Left / Saved" : tab}
                                    </button>
                                ))}
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                Stored until removed
                            </span>
                        </div>

                        {visibleItems.length === 0 ? (
                            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                                No messages in this filter.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {visibleItems.map((item) => {
                                    const isOpen = expandedId === item.id
                                    const link = classifyActionUrl(item.actionUrl)
                                    return (
                                        <div
                                            key={item.id}
                                            className={`rounded-lg border p-2.5 bg-white dark:bg-slate-900 ${
                                                !item.read
                                                    ? "border-brand-300 dark:border-brand-600"
                                                    : item.kept
                                                    ? "border-emerald-200 dark:border-emerald-700"
                                                    : "border-slate-200 dark:border-slate-700"
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => handleToggleOpenMessage(item.id)}
                                                className="w-full text-left"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                                        {!item.read && "• "}
                                                        {item.title}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                                                        {item.kept ? "Kept • " : ""}
                                                        {item.createdAt}
                                                    </span>
                                                </div>
                                                <p
                                                    className={`text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed whitespace-pre-line ${
                                                        isOpen ? "" : "line-clamp-1"
                                                    }`}
                                                >
                                                    {item.message}
                                                </p>
                                            </button>

                                            {isOpen && link && (
                                                <div className="mt-2">
                                                    {link.kind === "internal" ? (
                                                        <Link
                                                            to={link.href}
                                                            className="inline-flex items-center gap-1 rounded-md bg-brand-50 dark:bg-brand-950/70 border border-brand-200 dark:border-brand-700 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:text-brand-300 hover:underline"
                                                        >
                                                            {item.actionLabel || "Open →"}
                                                        </Link>
                                                    ) : (
                                                        <a
                                                            href={link.href}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 rounded-md bg-brand-50 dark:bg-brand-950/70 border border-brand-200 dark:border-brand-700 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:text-brand-300 hover:underline"
                                                        >
                                                            {item.actionLabel || "Open link →"}
                                                        </a>
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleOpenMessage(item.id)}
                                                    className="text-[11px] font-bold text-brand-700 dark:text-brand-300 hover:underline"
                                                >
                                                    {isOpen ? "Less" : "Read"}
                                                </button>

                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleLeaveInInbox(item.id)}
                                                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                                            item.kept
                                                                ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200"
                                                                : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        }`}
                                                    >
                                                        {item.kept ? "Kept" : "Keep"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemove(item.id)}
                                                        className="rounded-md border border-red-200 dark:border-red-800 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </section>
        </>
    )
}
