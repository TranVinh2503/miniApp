import { useEffect, useMemo, useState } from 'react'
import { Card, Typography, Select, Table, Button, Space, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { listCategories, listProductsByCategory, listAnalysisByProduct, type AiPhotoCategory, type AiPhotoProduct, type AiPhotoAnalysis } from '../api/aiphoto'

export default function AiPhotoReport() {
  const [cats, setCats] = useState<AiPhotoCategory[]>([])
  const [products, setProducts] = useState<AiPhotoProduct[]>([])
  const [analyses, setAnalyses] = useState<AiPhotoAnalysis[]>([])
  const [categoryId, setCategoryId] = useState<string | undefined>()
  const [productId, setProductId] = useState<string | undefined>()
  const [loadingCats, setLoadingCats] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [loadingAnalyses, setLoadingAnalyses] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | undefined>()

  async function loadCategories() {
    setLoadingCats(true)
    try {
      const res = await listCategories({ limit: 100 })
      setCats(res.items)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load categories failed'
      message.error(msg)
    } finally {
      setLoadingCats(false)
    }
  }

  async function loadProducts(catId: string) {
    setLoadingProducts(true)
    try {
      const res = await listProductsByCategory(catId, { limit: 100 })
      setProducts(res.items)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load products failed'
      message.error(msg)
    } finally {
      setLoadingProducts(false)
    }
  }

  async function loadAnalyses(reset = true) {
    if (!productId) return
    setLoadingAnalyses(true)
    try {
      const res = await listAnalysisByProduct(productId, { limit: 20, cursor: reset ? undefined : nextCursor })
      setAnalyses(prev => reset ? res.items : [...prev, ...res.items])
      setNextCursor(res.nextCursor)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load analyses failed'
      message.error(msg)
    } finally {
      setLoadingAnalyses(false)
    }
  }

  useEffect(() => { loadCategories() }, [])
  useEffect(() => { if (categoryId) loadProducts(categoryId) }, [categoryId])
  useEffect(() => { if (productId) loadAnalyses(true) }, [productId])

  function fmtTime(s?: string | null) {
    if (!s) return ''
    const d = new Date(s)
    if (isNaN(d.getTime())) return ''
    // Convert to GMT+7 (Asia/Bangkok)
    const utcMs = d.getTime() + d.getTimezoneOffset() * 60000
    const vn = new Date(utcMs + 7 * 3600000)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${pad(vn.getHours())}:${pad(vn.getMinutes())} ${pad(vn.getDate())}/${pad(vn.getMonth() + 1)}/${vn.getFullYear()}`
  }

  const columns: ColumnsType<AiPhotoAnalysis> = useMemo(() => [
    { title: 'Địa chỉ', dataIndex: 'address', key: 'address' },
    { title: 'Chụp lúc', key: 'capturedAt', render: (_, r) => fmtTime(r.capturedAt) },
    { title: 'Tạo lúc', key: 'createdAt', render: (_, r) => fmtTime(r.createdAt) },
    { title: 'GPS', key: 'gps', render: (_, r) => (r.gpsLat != null && r.gpsLng != null) ? `${r.gpsLat}, ${r.gpsLng}` : '' },
  ], [])

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>BÁO CÁO TẠO ẢNH</Typography.Title>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Select
            placeholder="Chọn danh mục"
            style={{ minWidth: 220 }}
            loading={loadingCats}
            options={cats.map(c => ({ label: c.name, value: c.id }))}
            value={categoryId}
            onChange={v => { setCategoryId(v); setProductId(undefined); setAnalyses([]); setNextCursor(undefined) }}
          />
          <Select
            placeholder="Chọn sản phẩm"
            style={{ minWidth: 220 }}
            loading={loadingProducts}
            options={products.map(p => ({ label: p.name, value: p.id }))}
            value={productId}
            onChange={v => { setProductId(v); setAnalyses([]); setNextCursor(undefined) }}
            disabled={!categoryId}
          />
          <Button onClick={() => loadAnalyses(true)} disabled={!productId} loading={loadingAnalyses}>Tải lại</Button>
          <Button onClick={() => loadAnalyses(false)} disabled={!productId || !nextCursor} loading={loadingAnalyses}>Tải thêm</Button>
        </Space>
      </Card>

      <Card>
        <Table<AiPhotoAnalysis>
          rowKey="id"
          columns={columns}
          dataSource={analyses}
          loading={loadingAnalyses}
          pagination={false}
        />
      </Card>
    </div>
  )
}
