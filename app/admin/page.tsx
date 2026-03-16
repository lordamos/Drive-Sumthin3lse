"use client"

import * as React from "react"
import { getApplications, approveApplication } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, ShieldAlert, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

type ApplicationData = Awaited<ReturnType<typeof getApplications>>[0]

export default function AdminDashboard() {
  const [applications, setApplications] = React.useState<ApplicationData[]>([])
  const [loadingId, setLoadingId] = React.useState<string | null>(null)
  const [messages, setMessages] = React.useState<Record<string, { text: string; type: "success" | "error" }>>({})

  const loadApplications = React.useCallback(async () => {
    const data = await getApplications()
    setApplications(data)
  }, [])

  React.useEffect(() => {
    loadApplications()
  }, [loadApplications])

  const handleApprove = async (id: string) => {
    setLoadingId(id)
    setMessages(prev => {
      const newMessages = { ...prev }
      delete newMessages[id]
      return newMessages
    })
    
    try {
      const result = await approveApplication(id)
      
      setMessages(prev => ({
        ...prev,
        [id]: {
          text: result.message,
          type: result.success ? "success" : "error"
        }
      }))

      if (result.success) {
        await loadApplications()
      }
    } catch (error) {
      setMessages(prev => ({
        ...prev,
        [id]: { text: "An unexpected error occurred.", type: "error" }
      }))
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Admin Dashboard</h1>
          <p className="mt-2 text-zinc-500">Review applications and verify references before approval.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
          <div className="divide-y divide-zinc-100">
            {applications.map((app) => (
              <div key={app.id} className="p-6 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-semibold text-zinc-900">{app.applicantName}</h2>
                      <span className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider",
                        app.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      )}>
                        {app.status}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-500">Application ID: {app.id}</p>
                    
                    <div className="mt-4 flex items-center gap-2 text-sm">
                      <span className="font-medium text-zinc-700">References:</span>
                      <span className={cn(
                        "flex items-center gap-1",
                        app.verifiedReferences >= 3 ? "text-emerald-600" : "text-amber-600"
                      )}>
                        {app.verifiedReferences >= 3 ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {app.verifiedReferences} / {app.totalReferences} Verified
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <Button
                      onClick={() => handleApprove(app.id)}
                      disabled={app.status === "APPROVED" || loadingId === app.id}
                      className={cn(
                        "w-full sm:w-auto",
                        app.status === "APPROVED" ? "bg-zinc-100 text-zinc-400" : ""
                      )}
                    >
                      {loadingId === app.id ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Approving...
                        </>
                      ) : app.status === "APPROVED" ? (
                        "Approved"
                      ) : (
                        "Approve Application"
                      )}
                    </Button>
                  </div>
                </div>
                
                {messages[app.id] && (
                  <div className={cn(
                    "p-4 rounded-xl border flex items-start gap-3 mt-2",
                    messages[app.id].type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                  )}>
                    {messages[app.id].type === "success" ? <CheckCircle2 className="h-5 w-5 mt-0.5" /> : <ShieldAlert className="h-5 w-5 mt-0.5" />}
                    <p className="font-medium text-sm">{messages[app.id].text}</p>
                  </div>
                )}
              </div>
            ))}
            
            {applications.length === 0 && (
              <div className="p-12 text-center text-zinc-500">
                No applications found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
