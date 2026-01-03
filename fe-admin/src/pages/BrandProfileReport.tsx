import { useEffect, useMemo, useState } from 'react'
import { Button, Card, Col, Form, Input, Row, Table, Typography, message } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { SorterResult } from 'antd/es/table/interface'
import { fetchBrandingReport, type BrandingReportItem, type BrandingReportResponse } from '../api/report'

type Filters = {
  dealer_id?: string
}

export default function BrandProfileReport() {
  const [form] = Form.useForm<Filters>()
  const [data, setData] = useState<BrandingReportResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sorting, setSorting] = useState<'ASD' | 'DES' | undefined>(undefined)

  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

  function joinList(list?: (string | number)[], sep = ', ') {
    return (list && list.length > 0) ? list.join(sep) : ''
  }

  const columns: ColumnsType<BrandingReportItem> = useMemo(() => [
    {
      title: 'Số điện thoại',
      dataIndex: 'dealer_id',
      key: 'dealer_id',
      width: 200,
    },
    {
      title: 'Tên đại lý',
      dataIndex: 'brand_name_full',
      key: 'brand_name_full',
      sorter: true,
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Địa chỉ',
      key: 'address',
      render: (_, r) => {
        const parts = [r.location?.number, r.location?.street].filter(Boolean)
        return parts.join(' ')
      },
      width: 200,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Phường/xã',
      key: 'ward',
      render: (_, r) => r.location?.ward,
      width: 200,
    },
    {
      title: 'Tỉnh/Thành phố',
      key: 'city',
      render: (_, r) => r.location?.city,
      width: 200,
    },
    {
      title: 'Dịch vụ chính',
      key: 'main_services',
      render: (_, r) => joinList(r.main_services),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Sản phẩm',
      key: 'product_portfolio',
      render: (_, r) => joinList((r.product_portfolio || []).map(p => `${p.product}: ${p.rate}%`)),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Khách hàng mục tiêu',
      key: 'target_customers',
      render: (_, r) => joinList(r.target_customers),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Điểm mạnh',
      key: 'competitive_advantage',
      render: (_, r) => joinList(r.competitive_advantage),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Giá trị cốt lõi',
      key: 'core_values',
      render: (_, r) => joinList(r.core_values),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Slogan',
      dataIndex: 'slogan',
      key: 'slogan',
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Tầm nhìn',
      key: 'future_vision',
      render: (_, r) => joinList(r.future_vision),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Logo',
      key: 'logo_style',
      render: (_, r) => joinList(r.logo_style),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
    {
      title: 'Màu sắc',
      key: 'main_color',
      render: (_, r) => joinList(r.main_color),
      width: 250,
    },
    {
      title: 'Doanh thu',
      key: 'revenue',
      render: (_, r) => joinList(r.revenue),
      width: 250,
      onCell: () => ({ style: { whiteSpace: 'normal', wordBreak: 'break-word' } }),
    },
  ], [])

  async function load() {
    setLoading(true)
    try {
      const values = form.getFieldsValue() as Filters
      const res = await fetchBrandingReport(
        {
          ...values,
          page,
          limit: pageSize,
          sorting,
        },
        token
      )
      setData(res)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load failed'
      message.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, sorting])

  function onFinish() {
    setPage(1)
    load()
  }

  function onReset() {
    form.resetFields()
    setPage(1)
    load()
  }

  function handleTableChange(pag: TablePaginationConfig, _filters: any, sorter: SorterResult<BrandingReportItem> | SorterResult<BrandingReportItem>[]) {
    if (!Array.isArray(sorter)) {
      const order = sorter.order
      if (order === 'ascend') setSorting('ASD')
      else if (order === 'descend') setSorting('DES')
      else setSorting(undefined)
    }
    if (pag.current) setPage(pag.current)
    if (pag.pageSize) setPageSize(pag.pageSize)
  }

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>Báo cáo Hồ sơ Đại lý</Typography.Title>
      <Card style={{ marginBottom: 16 }}>
        <Form<Filters> form={form} layout="inline" onFinish={onFinish} style={{ width: '100%' }}>
          <Row gutter={8} style={{ width: '100%' }}>
            <Col flex="auto">
              <Form.Item name="dealer_id" style={{ marginBottom: 0, width: '100%' }}>
                <Input.Search
                  placeholder="Nhập số điện thoại đại lý (VD: 0967739614)"
                  allowClear
                  enterButton="Tìm kiếm"
                  onSearch={() => form.submit()}
                />
              </Form.Item>
            </Col>
            <Col>
              <Button onClick={onReset}>Xoá</Button>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card>
        <Table<BrandingReportItem>
          rowKey={(r) => `${r.session_id}-${r.dealer_id}`}
          loading={loading}
          columns={columns}
          dataSource={data?.data || []}
          onChange={handleTableChange}
          pagination={{
            current: data?.metadata.currentPage || page,
            pageSize: data?.metadata.pageSize || pageSize,
            total: data?.metadata.totalCount || 0,
            showSizeChanger: true,
          }}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  )
}
