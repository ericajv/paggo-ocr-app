"use client"

import { useEffect, useState } from "react"
import { getUploads, type Upload } from "@/lib/api/uploads"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Eye, UploadIcon } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUploads() {
      try {
        const { uploads: data } = await getUploads()
        setUploads(data)
      } catch (error) {
        console.error("Failed to fetch uploads:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUploads()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PDF_COMPLETED":
        return "bg-green-500/10 text-green-500"
      case "UPLOAD_PENDING":
        return "bg-yellow-500/10 text-yellow-500"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Your Invoices</h1>
          <p className="text-muted-foreground">View and manage all your uploaded invoices</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/upload">
            <UploadIcon className="h-4 w-4 mr-2" />
            Upload Invoice
          </Link>
        </Button>
      </div>

      {uploads.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">No invoices yet</p>
            <p className="text-sm text-muted-foreground mb-4">Upload your first invoice to get started</p>
            <Button asChild>
              <Link href="/dashboard/upload">Upload Invoice</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {uploads.map((upload) => (
            <Card key={upload.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <FileText className="h-8 w-8 text-primary" />
                  <Badge className={getStatusColor(upload.status)}>{upload.status.replace(/_/g, " ")}</Badge>
                </div>
                <CardTitle className="text-lg mt-4">Invoice</CardTitle>
                <CardDescription>
                  {new Date(upload.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {upload.ocrConfidence && (
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-1">OCR Confidence</p>
                    <p className="text-2xl font-bold">{upload.ocrConfidence}%</p>
                  </div>
                )}
                <Button asChild className="w-full bg-transparent" variant="outline">
                  <Link href={`/dashboard/invoice/${upload.id}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
