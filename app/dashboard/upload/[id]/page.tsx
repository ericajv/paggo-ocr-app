"use client"

import { useEffect, useState, use, useRef } from "react"
import { getUploads, generatePDF, type Upload } from "@/lib/api/uploads"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Download, Send, FileText } from "lucide-react"
import Image from "next/image"
import { useCompletion } from "@ai-sdk/react";
import { API_BASE_URL } from "@/lib/api/httpclient"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function UploadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [upload, setUpload] = useState<Upload | null>(null)
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState<Array<{ prompt: string; response: string }>>([])
  const [generatingPDF, setGeneratingPDF] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const pageEndRef = useRef<HTMLDivElement>(null)
  const { token } = useAuth()
  const router = useRouter()

  const { input, handleInputChange, handleSubmit, completion, isLoading, setInput } = useCompletion({
    api: API_BASE_URL + '/ai-chat',
    body: { uploadId: id },
    headers: {
      'Content-type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    initialInput: "Summarize the text from {content}",
  })

  useEffect(() => {
    async function fetchUpload() {
      try {
        const { uploads } = await getUploads()
        const found = uploads.find((u) => u.id === id)
        if (found) {
          setUpload(found)
          setConversations(found.conversations || [])
        }
      } catch (error) {
        alert("Failed to fetch upload: " + error)
      } finally {
        setLoading(false)
      }
    }

    fetchUpload()
  }, [id])

  // when isLoading changes from true to false, we have received a response
  // and can update the conversations and clear the input
  useEffect(() => {
    if (!isLoading && completion !== '') {
      setConversations((prev) => [...prev, { prompt: input, response: completion }])
      setInput("")
    }
  }, [isLoading, completion])

  // scroll to bottom when conversations change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    pageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [completion])

  const handleSendMessage = async (event: any) => {
    if (!input.trim() || !upload) {
      return
    }

    if (event instanceof KeyboardEvent && event.key !== "Enter") {
      return
    }

    handleSubmit()
  }

  const handleGeneratePDF = async () => {
    alert("A new PDF will be generated.")

    setGeneratingPDF(true)

    try {
      if (!input.trim() || !upload) {
        return
      }

      await generatePDF(upload.id)

      alert("PDF generation started. It will be available shortly.")

      setTimeout(() => window.location.reload(), 2000)
    } catch (error) {
      alert("PDF generation failed: " + error)
    } finally {
      setGeneratingPDF(false)
    }
  }

  const handleDownloadPDF = () => {
    if (upload?.outputFileKey) {
      window.open(upload.outputFileKey, "_blank")
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!upload) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center text-muted-foreground">Upload not found</div>
      </div>
    )
  }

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

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">Upload Details</h1>
          <Badge className={getStatusColor(upload.status)}>{upload.status.replace(/_/g, " ")}</Badge>
        </div>
        <p className="text-muted-foreground">
          Uploaded{" "}
          {new Date(upload.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {upload.inputFileKey && (
            <Card>
              <CardHeader>
                <CardTitle>Upload Image</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative w-full aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                  <Image
                    src={upload.inputFileKey || "/placeholder.svg"}
                    alt="Upload"
                    fill
                    className="object-contain"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {upload.ocrResult && (
            <Card>
              <CardHeader>
                <CardTitle>Extracted Text</CardTitle>
                {upload.ocrConfidence && <CardDescription>Confidence: {upload.ocrConfidence}%</CardDescription>}
              </CardHeader>
              <CardContent>
                <pre className="text-sm whitespace-pre-wrap font-mono bg-muted p-4 rounded-lg">{upload.ocrResult}</pre>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Download</CardTitle>
              <CardDescription>Generate or download the processed PDF</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              {upload.outputFileKey ? (
                <div className="flex gap-2 grow">
                  <Button
                    onClick={handleDownloadPDF}
                    className="flex-1"
                    disabled={generatingPDF}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button
                    onClick={handleGeneratePDF}
                    disabled={generatingPDF}
                    className="flex-1"
                    variant="destructive"
                    >
                    <FileText className="h-4 w-4 mr-2" />
                    {generatingPDF ? "Generating..." : "Generate PDF"}
                  </Button>
                </div>
              ) : (
                <Button onClick={handleGeneratePDF} disabled={generatingPDF} className="flex-1">
                  <FileText className="h-4 w-4 mr-2" />
                  {generatingPDF ? "Generating..." : "Generate PDF"}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>AI Assistant</CardTitle>
            <CardDescription>Ask questions about this uploaded file</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4 max-h-96 overflow-y-auto no-scrollbar">
              {conversations.map((conv, index) => (
                <div key={index} className="space-y-2">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <p className="text-sm font-medium mb-1">You</p>
                    <p className="text-sm">{conv.prompt}</p>
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm font-medium mb-1">AI Assistant</p>
                    <p className="text-sm">{conv.response}</p>
                  </div>
                </div>
              ))}

              {(isLoading && <div key={conversations.length + 1} className="space-y-2">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <p className="text-sm font-medium mb-1">You</p>
                  <p className="text-sm">{input}</p>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm font-medium mb-1">AI Assistant</p>
                  <p className="text-sm">{completion}</p>
                </div>
              </div>)}

              {/* Dummy div to scroll to */}
              <div ref={messagesEndRef} />

            </div>

            <div className="flex gap-2 flex-col">
              <div className="flex gap-2 pt-2">
                <Input
                  placeholder="Ask about this uploaded file..."
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleSendMessage}
                />
                <Button onClick={handleSendMessage} disabled={isLoading || !input.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Remember: you can use the variable
                <code className="text-violet-400"> {'{content}'} </code>
                in your prompt to include the content of the extracted text.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dummy div to scroll to */}
      <div ref={pageEndRef} />
    </div>
  )
}
