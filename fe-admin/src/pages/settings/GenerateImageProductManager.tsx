import { useEffect, useMemo, useState } from 'react'
import { Typography, Card, Form, Input, Button, Space, Table, message, Popconfirm, Select, Upload, Image, Tabs, Modal, Spin } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined, DeleteOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons'
import { createCategory, deleteCategory, listCategories, listProductsByCategory, createProduct, updateCategory, updateProduct, deleteProduct, type AiPhotoCategory, type AiPhotoProduct } from '../../api/aiphoto'
import { uploadLogo } from '../../services/logoUploader'

type CatForm = { name: string; prompt: string; instruction?: string }
type ProdForm = { name: string; categoryId?: string; imageUrl?: string }

export default function GenerateImageProductManager() {
  const [catForm] = Form.useForm<CatForm>()
  const [prodForm] = Form.useForm<ProdForm>()
  const [cats, setCats] = useState<AiPhotoCategory[]>([])
  const [catsLoading, setCatsLoading] = useState(false)
  const [prodLoading, setProdLoading] = useState(false)
  const [products, setProducts] = useState<AiPhotoProduct[]>([])
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined)
  const [selectedCat, setSelectedCat] = useState<string | undefined>(undefined)
  const [creatingCat, setCreatingCat] = useState(false)
  const [creatingProd, setCreatingProd] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Modal states
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<AiPhotoCategory | null>(null)
  const [prodModalOpen, setProdModalOpen] = useState(false)
  const [editingProd, setEditingProd] = useState<AiPhotoProduct | null>(null)

  async function loadCategories() {
    setCatsLoading(true)
    try {
      const res = await listCategories({ limit: 100 })
      setCats(res.items)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load categories failed'
      message.error(msg)
    } finally {
      setCatsLoading(false)
    }
  }

  async function loadProducts(reset = true) {
    if (!selectedCat) {
      setProducts([])
      setNextCursor(undefined)
      return
    }
    setProdLoading(true)
    try {
      const res = await listProductsByCategory(selectedCat, { limit: 20, cursor: reset ? undefined : nextCursor })
      setProducts(prev => reset ? res.items : [...prev, ...res.items])
      setNextCursor(res.nextCursor)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load products failed'
      message.error(msg)
    } finally {
      setProdLoading(false)
    }
  }

  useEffect(() => { loadCategories() }, [])

  useEffect(() => {
    // Khi chọn category khác thì reset list và load lại
    prodForm.setFieldsValue({ categoryId: selectedCat })
    loadProducts(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCat])

  // Populate form khi mở modal sửa sản phẩm
  useEffect(() => {
    if (editingProd && prodModalOpen) {
      setTimeout(() => {
        prodForm.setFieldsValue({
          name: editingProd.name,
          categoryId: editingProd.categoryId,
          imageUrl: editingProd.imageUrl,
        })
      }, 0)
    }
  }, [prodModalOpen, editingProd, prodForm])

  // Populate form khi mở modal sửa danh mục
  useEffect(() => {
    if (editingCat && catModalOpen) {
      setTimeout(() => {
        catForm.setFieldsValue({
          name: editingCat.name,
          prompt: editingCat.prompt,
          instruction: editingCat.instruction,
        })
      }, 0)
    }
  }, [catModalOpen, editingCat, catForm])

  async function onSubmitCategory(values: CatForm) {
    setCreatingCat(true)
    try {
      if (editingCat) {
        await updateCategory(editingCat.id, values)
        message.success('Đã cập nhật danh mục')
      } else {
        await createCategory(values)
        message.success('Đã tạo danh mục')
      }
      setCatModalOpen(false)
      setEditingCat(null)
      catForm.resetFields()
      await loadCategories()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save category failed'
      message.error(msg)
    } finally {
      setCreatingCat(false)
    }
  }

  async function onDeleteCategory(id: string) {
    try {
      await deleteCategory(id)
      message.success('Đã xoá danh mục')
      if (selectedCat === id) setSelectedCat(undefined)
      await loadCategories()
      setProducts([])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Delete failed'
      if (typeof msg === 'string' && msg.includes('409')) {
        message.error('Không thể xoá: Danh mục vẫn còn sản phẩm. Hãy xoá/di chuyển sản phẩm trước.')
      } else {
        message.error(msg)
      }
    }
  }

  async function onSubmitProduct(values: ProdForm) {
    if (!values.categoryId || !values.imageUrl || !values.name) {
      message.error('Vui lòng nhập đủ tên, chọn danh mục và upload ảnh')
      return
    }
    setCreatingProd(true)
    try {
      if (editingProd) {
        await updateProduct(editingProd.id, { name: values.name, categoryId: values.categoryId, imageUrl: values.imageUrl })
        message.success('Đã cập nhật sản phẩm')
      } else {
        await createProduct({ name: values.name, categoryId: values.categoryId, imageUrl: values.imageUrl })
        message.success('Đã tạo sản phẩm')
      }
      setProdModalOpen(false)
      setEditingProd(null)
      prodForm.resetFields()
      prodForm.setFieldsValue({ categoryId: selectedCat })
      await loadProducts(true)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save product failed'
      message.error(msg)
    } finally {
      setCreatingProd(false)
    }
  }

  const catCols: ColumnsType<AiPhotoCategory> = useMemo(() => [
    { title: 'Tên', dataIndex: 'name', key: 'name' },
    { title: 'Prompt', dataIndex: 'prompt', key: 'prompt', ellipsis: true },
    { title: 'Instruction', dataIndex: 'instruction', key: 'instruction', ellipsis: true },
    {
      title: 'Thao tác', key: 'actions', width: 180,
      render: (_, r) => (
        <Space>
          <Button size="small" type={selectedCat === r.id ? 'primary' : 'default'} onClick={() => setSelectedCat(r.id)}>Xem sản phẩm</Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingCat(r); catForm.resetFields(); setCatModalOpen(true) }} />
          <Popconfirm title="Xoá danh mục?" onConfirm={() => onDeleteCategory(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ], [selectedCat])

  const prodCols: ColumnsType<AiPhotoProduct> = useMemo(() => [
    { title: 'Tên', dataIndex: 'name', key: 'name' },
    { title: 'Ảnh', key: 'image', width: 120, render: (_, r) => <Image width={80} src={r.imageUrl} alt={r.name} /> },
    {
      title: 'Thao tác', key: 'actions', width: 140,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditingProd(r); prodForm.resetFields(); setProdModalOpen(true) }} />
          <Popconfirm title="Xoá sản phẩm?" onConfirm={async () => { await deleteProduct(r.id); message.success('Đã xoá'); await loadProducts(true) }}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ], [])

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>QUẢN LÝ SẢN PHẨM TẠO ẢNH</Typography.Title>
      <Tabs
        items={[
          {
            key: 'categories',
            label: 'Danh mục',
            children: (
              <Card title="Danh sách danh mục" extra={<Space>
                <Button icon={<ReloadOutlined />} onClick={() => loadCategories()} loading={catsLoading}>Tải lại</Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingCat(null); catForm.resetFields(); setCatModalOpen(true) }}>Thêm mới</Button>
              </Space>}>
                <Table<AiPhotoCategory>
                  rowKey="id"
                  loading={catsLoading}
                  columns={catCols}
                  dataSource={cats}
                  size="small"
                  pagination={false}
                />
              </Card>
            )
          },
          {
            key: 'products',
            label: 'Sản phẩm',
            children: (
              <Card title="Danh sách sản phẩm" extra={<Space>
                <Select
                  style={{ minWidth: 220 }}
                  placeholder="Chọn danh mục"
                  value={selectedCat}
                  options={cats.map(c => ({ label: c.name, value: c.id }))}
                  onChange={(v) => setSelectedCat(v)}
                />
                <Button icon={<ReloadOutlined />} onClick={() => loadProducts(true)} disabled={!selectedCat} loading={prodLoading}>Tải lại</Button>
                <Button type="primary" icon={<PlusOutlined />} disabled={!selectedCat} onClick={() => { setEditingProd(null); prodForm.resetFields(); prodForm.setFieldsValue({ categoryId: selectedCat }); setProdModalOpen(true) }}>Thêm mới</Button>
              </Space>}>
                <Table<AiPhotoProduct>
                  rowKey="id"
                  loading={prodLoading}
                  columns={prodCols}
                  dataSource={products}
                  size="small"
                  pagination={false}
                />
                <div style={{ marginTop: 8 }}>
                  <Button onClick={() => loadProducts(false)} disabled={!selectedCat || !nextCursor} loading={prodLoading}>Tải thêm</Button>
                </div>
              </Card>
            )
          }
        ]}
      />

      {/* Category Modal */}
      <Modal
        title={editingCat ? 'Sửa danh mục' : 'Thêm danh mục'}
        open={catModalOpen}
        onCancel={() => { setCatModalOpen(false); setEditingCat(null); catForm.resetFields() }}
        onOk={() => catForm.submit()}
        confirmLoading={creatingCat}
        destroyOnClose
        forceRender
      >
        <Form<CatForm>
          key={editingCat ? editingCat.id : 'new-cat'}
          form={catForm}
          layout="vertical"
          onFinish={onSubmitCategory}
          preserve={false}
          initialValues={editingCat ? { name: editingCat.name, prompt: editingCat.prompt, instruction: editingCat.instruction } : undefined}
        >
          <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Nhập tên danh mục' }]}> 
            <Input placeholder="Ví dụ: Chân dung, Phong cảnh..." />
          </Form.Item>
          <Form.Item name="prompt" label="Prompt" rules={[{ required: true, message: 'Nhập prompt' }]}>
            <Input.TextArea rows={4} placeholder="Prompt mô tả chung cho danh mục" />
          </Form.Item>
          <Form.Item name="instruction" label="Instruction">
            <Input.TextArea rows={3} placeholder="Hướng dẫn bổ sung (tuỳ chọn)" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Product Modal */}
      <Modal
        title={editingProd ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        open={prodModalOpen}
        onCancel={() => { setProdModalOpen(false); setEditingProd(null); prodForm.resetFields() }}
        onOk={() => prodForm.submit()}
        confirmLoading={creatingProd}
        destroyOnClose
        forceRender
      >
        <Form<ProdForm>
          key={editingProd ? editingProd.id : 'new-prod'}
          form={prodForm}
          layout="vertical"
          onFinish={onSubmitProduct}
          preserve={false}
          initialValues={editingProd ? { name: editingProd.name, categoryId: editingProd.categoryId, imageUrl: editingProd.imageUrl } : { categoryId: selectedCat }}
        >
          <Form.Item name="categoryId" label="Danh mục" rules={[{ required: true, message: 'Chọn danh mục' }]}> 
            <Select
              placeholder="Chọn danh mục"
              options={cats.map(c => ({ label: c.name, value: c.id }))}
            />
          </Form.Item>
          <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true, message: 'Nhập tên sản phẩm' }]}>
            <Input placeholder="Tên sản phẩm" />
          </Form.Item>
          <Form.Item name="imageUrl" hidden rules={[{ required: true, message: 'Cần upload ảnh' }]}>
            <Input readOnly />
          </Form.Item>
          <Upload.Dragger
            accept="image/*"
            maxCount={1}
            multiple={false}
            showUploadList={false}
            name="file"
            disabled={uploading}
            onDrop={(e) => {
              const f = e.dataTransfer?.files?.[0]
              if (f) message.info(`Đã kéo: ${f.name}`)
            }}
            onChange={(info) => {
              if (info.file.status === 'uploading') return
              if (info.file.status === 'done') {
                message.success('Ảnh đã sẵn sàng')
              } else if (info.file.status === 'error') {
                message.error('Upload lỗi')
              }
            }}
            customRequest={async (options) => {
              const { file, onError, onSuccess, onProgress } = options as any
              try {
                setUploading(true)
                onProgress?.({ percent: 10 })
                const f = file as File
                const { url } = await uploadLogo(f)
                onProgress?.({ percent: 90 })
                prodForm.setFieldsValue({ imageUrl: url })
                onSuccess && onSuccess(undefined as any)
                message.success('Đã upload ảnh')
              } catch (e) {
                onError && onError(e as any)
              } finally {
                setUploading(false)
              }
            }}
            style={{ padding: 12 }}
          >
            {uploading ? (
              <div style={{ padding: 8 }}>
                <Spin />
                <p style={{ marginTop: 8 }}>Đang upload ảnh...</p>
              </div>
            ) : (
              <p>Thả ảnh vào đây hoặc bấm để chọn</p>
            )}
            {prodForm.getFieldValue('imageUrl') && (
              <div style={{ marginTop: 8 }}>
                <Image width={120} src={prodForm.getFieldValue('imageUrl')} alt="preview" />
              </div>
            )}
          </Upload.Dragger>
        </Form>
      </Modal>
    </div>
  )
}
