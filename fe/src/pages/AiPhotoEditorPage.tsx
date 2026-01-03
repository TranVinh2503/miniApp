import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { aiPhotoService } from "../services/aiPhotoService"
import type { AiPhotoCategory, AiPhotoProduct } from "../types/aiPhoto"

export default function AiPhotoEditorPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<AiPhotoCategory[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selected = useMemo(() => categories.find(c => c.id === selectedId) || null, [categories, selectedId])

  // Products state
  const [products, setProducts] = useState<AiPhotoProduct[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [errorProducts, setErrorProducts] = useState<string | null>(null)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const hasSelection = !!selectedProductId

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await aiPhotoService.fetchCategories({ limit: 30 })
        if (!mounted) return
        setCategories(res.items || [])
        setSelectedId((res.items?.[0]?.id as string) || null)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || "Lỗi tải danh mục")
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  // Load products when category changes
  useEffect(() => {
    let mounted = true
    async function load() {
      if (!selectedId) return
      try {
        setLoadingProducts(true)
        setErrorProducts(null)
        setProducts([])
        setSelectedProductId(null)
        const res = await aiPhotoService.fetchProductsByCategory({ categoryId: selectedId, limit: 24 })
        if (!mounted) return
        setProducts(res.items || [])
        setNextCursor(res.nextCursor ?? null)
      } catch (e: any) {
        if (!mounted) return
        setErrorProducts(e?.message || "Lỗi tải sản phẩm")
      } finally {
        if (mounted) setLoadingProducts(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [selectedId])

  async function loadMore() {
    if (!selectedId || !nextCursor || loadingProducts) return
    try {
      setLoadingProducts(true)
      const res = await aiPhotoService.fetchProductsByCategory({ categoryId: selectedId, limit: 24, cursor: nextCursor })
      setProducts(prev => [...prev, ...(res.items || [])])
      setNextCursor(res.nextCursor ?? null)
    } catch (e: any) {
      setErrorProducts(e?.message || "Lỗi tải thêm sản phẩm")
    } finally {
      setLoadingProducts(false)
    }
  }

  function selectProduct(id: string) {
    setSelectedProductId(prev => (prev === id ? null : id))
  }

  function handleContinue() {
    if (!selectedProductId) return
    navigate(`/aiPhotoEditor/upload?productId=${encodeURIComponent(selectedProductId)}`)
  }

  return (
    <div className="min-h-screen w-full bg-white text-slate-900">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200" style={{ zIndex: 100 }}>
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="text-base font-semibold">AI Photo Editor</div>
        </div>
      </header>

      <main className="px-0">
        <section className="w-full">
          <div className="px-4 pt-4 pb-2 text-sm font-medium">Danh mục</div>
          <div className="px-4 pb-3">
            {loading ? (
              <div className="text-sm text-slate-500">Đang tải...</div>
            ) : error ? (
              <div className="text-sm text-red-600">{error}</div>
            ) : categories.length === 0 ? (
              <div className="text-sm text-slate-500">Chưa có danh mục</div>
            ) : (
              <select
                value={selectedId ?? ''}
                onChange={(e) => setSelectedId(e.target.value || null)}
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </section>

        <section className="px-4 py-4">
          {selected ? (
            <div className="space-y-3">
              <div className="text-sm text-slate-500">Hướng dẫn</div>
              <div className="text-base leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                {selected.instruction || "Không có hướng dẫn cho danh mục này"}
              </div>
              <div className="pt-2" />
              <div className="text-sm font-medium">Sản phẩm</div>
              {errorProducts ? (
                <div className="text-sm text-red-600">{errorProducts}</div>
              ) : null}
              <div className="grid grid-cols-2 gap-3">
                {products.map((p) => (
                  <label key={p.id} className="relative block group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <input
                      type="checkbox"
                      checked={selectedProductId === p.id}
                      onChange={() => selectProduct(p.id)}
                      className="peer absolute inset-0 z-10 opacity-0 cursor-pointer"
                    />
                    {/* Visible checkbox indicator */}
                    <div className="pointer-events-none absolute left-2 top-2 z-10 h-6 w-6 rounded-[6px] border bg-white flex items-center justify-center text-[12px] text-transparent border-slate-300 shadow-sm peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600">
                      ✓
                    </div>

                    <div className="relative aspect-square w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover transition-transform duration-300 group-active:scale-95 peer-checked:scale-[0.98]" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                        <div className="text-[11px] text-white leading-tight line-clamp-1">{p.name}</div>
                      </div>
                      {/* Selected overlay */}
                      <div className="pointer-events-none absolute inset-0 bg-blue-500/10 opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                    </div>
                    <div className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-transparent peer-checked:ring-blue-600"></div>
                  </label>
                ))}
                {loadingProducts && products.length === 0 ? (
                  <>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="aspect-square w-full rounded-xl border border-slate-200 bg-slate-100 animate-pulse" />
                    ))}
                  </>
                ) : null}
              </div>
              {nextCursor ? (
                <div className="pt-3">
                  <button
                    onClick={loadMore}
                    disabled={loadingProducts}
                    className="w-full h-10 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {loadingProducts ? "Đang tải..." : "Tải thêm"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="text-sm text-slate-500">Hãy chọn một danh mục để xem hướng dẫn.</div>
          )}
        </section>
      </main>

      {hasSelection ? (
        <>
          <div className="h-20" />
          <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 p-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]" style={{ zIndex: 100 }}>
            <div className="max-w-md mx-auto">
              <button
                onClick={handleContinue}
                className="w-full h-12 rounded-xl bg-blue-600 text-white font-medium active:scale-[0.99]"
              >
                Tiếp tục
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
