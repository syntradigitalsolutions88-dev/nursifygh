import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"

import { verifyPaystackPayment } from "../api/payments"
import { useAuth } from "../contexts/AuthContext"

export default function CheckoutCallbackPage() {
    const [params] = useSearchParams()
    const reference = params.get("reference") || params.get("trxref")
    const navigate = useNavigate()
    const { refreshUser } = useAuth()
    const queryClient = useQueryClient()
    const [statusMsg, setStatusMsg] = useState("Verifying your MoMo / Card payment with Paystack…")
    const [verified, setVerified] = useState(false)

    useEffect(() => {
        let cancelled = false
        async function verifyAndActivate() {
            if (!reference) {
                await refreshUser().catch(() => {})
                navigate("/dashboard", { replace: true })
                return
            }

            for (let i = 0; i < 15; i++) {
                if (cancelled) return
                try {
                    const res = await verifyPaystackPayment(reference)
                    if (res.verified) {
                        setVerified(true)
                        setStatusMsg(res.message || "Payment verified! Your NursifyGH Pro pass is active.")
                        await Promise.all([
                            refreshUser(),
                            queryClient.invalidateQueries({ queryKey: ["subscription-status"] }),
                        ])
                        setTimeout(() => {
                            if (!cancelled) navigate("/dashboard", { replace: true })
                        }, 1400)
                        return
                    }
                    setStatusMsg(res.message || "Confirming payment with mobile money network…")
                } catch {
                    /* retry */
                }
                await new Promise((r) => setTimeout(r, 2000))
            }

            await refreshUser().catch(() => {})
            if (!cancelled) navigate("/dashboard", { replace: true })
        }

        verifyAndActivate()
        return () => {
            cancelled = true
        }
    }, [navigate, queryClient, reference, refreshUser])

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md max-w-md w-full text-center space-y-3">
                {verified ? (
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xl font-black">
                        ✓
                    </div>
                ) : (
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-3 border-teal-700 border-t-transparent" />
                )}
                <h1 className="text-xl font-black text-slate-900">
                    {verified ? "Pro Pass Activated!" : "Confirming Payment…"}
                </h1>
                <p className="text-sm text-slate-600">{statusMsg}</p>
                {reference && (
                    <p className="text-xs text-slate-400 font-mono">Reference: {reference}</p>
                )}
                <Link
                    to="/dashboard"
                    className="mt-2 inline-block text-sm font-bold text-teal-700 hover:underline"
                >
                    Continue to dashboard →
                </Link>
            </div>
        </div>
    )
}
