import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { aiPhotoService } from "../services/aiPhotoService"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export default function AiPhotoUploadPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const productId = searchParams.get("productId") || ""

  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [resultDataUrl, setResultDataUrl] = useState<string>("")
  const hasResult = !!resultDataUrl
  const [jobId, setJobId] = useState<string>("")
  const pollRef = useRef<number | null>(null)

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file])

  function validateAndSet(f?: File) {
    if (!f) return
    if (!f.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ")
      setFile(null)
      return
    }
    if (f.size > MAX_FILE_SIZE) {
      setError("Kích thước ảnh vượt quá 5MB")
      setFile(null)
      return
    }
    setError(null)
    setResultDataUrl("")
    setFile(f)
  }

  useEffect(() => {
    return () => {
      stopPolling()
    }
  }, [])

  function onBackToUpload() {
    // Quay lại bước upload: ẩn kết quả để hiển thị lại form upload
    setResultDataUrl("")
    // Giữ file để có thể tạo lại nhanh, hoặc gọi setFile(null) nếu muốn bắt chọn lại
  }

  function chooseAgain() {
    setError(null)
    setResultDataUrl("")
    setFile(null)
    setJobId("")
    stopPolling()
    if (inputRef.current) {
      inputRef.current.value = ""
      inputRef.current.click()
    }
  }

  function downloadResult() {
    if (!resultDataUrl) return
    const link = document.createElement("a")
    const ext = extFromDataUrl(resultDataUrl) || "png"
    link.href = resultDataUrl
    link.download = `ai-result.${ext}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  function extFromDataUrl(dataUrl: string): string | null {
    const match = /^data:([^;]+);base64,/.exec(dataUrl)
    if (!match) return null
    const mime = match[1]
    if (mime.includes("png")) return "png"
    if (mime.includes("jpeg")) return "jpg"
    if (mime.includes("jpg")) return "jpg"
    if (mime.includes("webp")) return "webp"
    return null
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    validateAndSet(f)
    // allow re-selecting the same file next time
    if (inputRef.current) inputRef.current.value = ""
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    validateAndSet(f)
  }

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
  }


  async function handleGenerate() {
    if (!file || !productId) return
    try {
      setSubmitting(true)
      setError(null)
      setResultDataUrl("")
      // Tạo job bằng file để tránh chuỗi base64 lớn
      const created = await aiPhotoService.createGenerateJob({ productId, file })
      setJobId(created.jobId)
      startPolling(created.jobId)
    } catch (e: any) {
      setSubmitting(false)
      setError(e?.message || "Không thể tạo ảnh. Vui lòng thử lại.")
    }
  }

  function startPolling(id: string) {
    stopPolling()
    // Poll mỗi 2s
    pollRef.current = window.setInterval(async () => {
      try {
        const job = await aiPhotoService.getGenerateJob(id)
        if (job.status === "done" && job.result) {
          const dataUrl = `data:${job.result.mimeType};base64,${job.result.imageBase64}`
          setResultDataUrl(dataUrl)
          setSubmitting(false)
          stopPolling()
        } else if (job.status === "error") {
          setError(job.error || "Không thể tạo ảnh. Vui lòng thử lại.")
          setSubmitting(false)
          stopPolling()
        }
      } catch (err: any) {
        setError(err?.message || "Lỗi kết nối khi kiểm tra trạng thái job")
        setSubmitting(false)
        stopPolling()
      }
    }, 2000)
  }

  function stopPolling() {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }

  function fileToBase64(f: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(f)
    })
  }

  return (
    <div className="min-h-screen w-full bg-white text-slate-900">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200" style={{ zIndex: 100 }}>
        <div className="px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="text-sm text-slate-600">Quay lại</button>
          <div className="text-base font-semibold">Tải ảnh lên</div>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-4">

        <div
          className="rounded-xl border border-dashed border-slate-300 bg-slate-50 h-56 flex items-center justify-center text-slate-500"
          onDrop={onDrop}
          onDragOver={onDragOver}
          onClick={() => inputRef.current?.click()}
        >
          {previewUrl ? (
            <div className="relative h-full w-full">
              <img src={previewUrl} alt="preview" className="absolute inset-0 h-full w-full object-contain p-2" />
              {submitting && !hasResult ? (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center text-slate-700 text-sm">
                  Đang tạo ảnh...
                </div>
              ) : null}
            </div>
          ) : (
            <div className="text-center">
              <div className="text-sm">Chọn hoặc kéo thả ảnh (tối đa 5MB)</div>
              <div className="text-xs text-slate-400 mt-1">Hỗ trợ: JPG, PNG, HEIC...</div>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />

        {error ? (
          <div className="mt-3 text-sm text-red-600">{error}</div>
        ) : null}

        {file ? (
          <div className="mt-4 text-xs text-slate-500">
            {file.name} • {(file.size / 1024 / 1024).toFixed(2)} MB
          </div>
        ) : null}

        {resultDataUrl ? (
          <div className="mt-6">
            <div className="text-sm font-medium mb-2">Kết quả</div>
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <img src={resultDataUrl} alt="result" className="w-full h-auto object-contain" />
            </div>
          </div>
        ) : null}
      </main>

      {file && !hasResult ? (
        <>
          <div className="h-20" />
          <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]" style={{ zIndex: 100 }}>
            <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
              <button disabled={submitting} onClick={chooseAgain} className="h-12 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium disabled:opacity-60">Chọn lại</button>
              <button disabled={submitting || !productId} onClick={handleGenerate} className="h-12 rounded-xl bg-blue-600 text-white font-medium active:scale-[0.99] disabled:opacity-60">
                {submitting ? "Đang tạo..." : "Tạo ảnh"}
              </button>
            </div>
          </div>
        </>
      ) : null}

      {hasResult ? (
        <>
          <div className="h-20" />
          <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]" style={{ zIndex: 100 }}>
            <div className="max-w-md mx-auto grid grid-cols-3 gap-3">
              <button onClick={onBackToUpload} className="h-12 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium">Quay lại</button>
              <button disabled={submitting || !productId || !file} onClick={handleGenerate} className="h-12 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 font-medium active:scale-[0.99] disabled:opacity-60">
                {submitting ? "Đang tạo..." : "Tạo lại"}
              </button>
              <button onClick={downloadResult} className="h-12 rounded-xl bg-blue-600 text-white font-medium active:scale-[0.99]">Lưu ảnh</button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
