import { useEffect, useMemo, useState } from 'react'
import { Card, Typography, Table, Button, Space, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { listAnalysisAll, type AiPhotoAnalysis } from '../api/aiphoto'

export default function AiPhotoFieldMergeReport() {
  const [rows, setRows] = useState<AiPhotoAnalysis[]>([])
  const [loading, setLoading] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | undefined>()

  async function load(reset = true) {
    setLoading(true)
    try {
      const res = await listAnalysisAll({ limit: 20, cursor: reset ? undefined : nextCursor })
      setRows(prev => reset ? res.items : [...prev, ...res.items])
      setNextCursor(res.nextCursor)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load failed'
      message.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(true) }, [])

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
    { title: 'Thời gian', key: 'capturedAt', render: (_, r) => fmtTime(r.capturedAt) },
    { title: 'GPS', key: 'gps', render: (_, r) => (r.gpsLat != null && r.gpsLng != null) ? `${r.gpsLat}, ${r.gpsLng}` : '' },
  ], [])

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>BÁO CÁO GHÉP ẢNH HIỆN TRƯỜNG</Typography.Title>
      <Card extra={<Space>
        <Button onClick={() => load(true)} loading={loading}>Tải lại</Button>
        <Button onClick={() => load(false)} disabled={!nextCursor} loading={loading}>Tải thêm</Button>
      </Space>}>
        <Table<AiPhotoAnalysis>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
        />
      </Card>
    </div>
  )
}
