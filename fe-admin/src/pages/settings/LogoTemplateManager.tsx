import { useState } from 'react'
import { Typography, Card, Form, Input, Button, Space, Upload, message, Divider, Select, Image } from 'antd'
import { PlusOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons'
import { uploadLogo } from '../../services/logoUploader'
import { addLogoEmblem, type AddEmblemPayload } from '../../api/logoTemplates'

type VariantForm = { variantName?: string; url?: string }
type FormValues = { category?: string; variant: VariantForm[] }

export default function LogoTemplateManager() {
  const [form] = Form.useForm<FormValues>()
  const [submitting, setSubmitting] = useState(false)

  async function handleUpload(index: number, file: File) {
    try {
      const { url } = await uploadLogo(file)
      const list = form.getFieldValue('variant') || []
      list[index] = { ...(list[index] || {}), url }
      form.setFieldsValue({ variant: list })
      message.success('Đã upload logo')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      message.error(msg)
    }
  }

  async function onFinish(values: FormValues) {
    setSubmitting(true)
    try {
      const payload: AddEmblemPayload = {
        category: values.category?.trim() || '',
        variant: (values.variant || [])
          .filter(v => v.variantName && v.url)
          .map(v => ({ variantName: v.variantName!.trim(), url: v.url! })),
      }

      if (!payload.category) {
        message.error('Vui lòng nhập danh mục (category)')
        setSubmitting(false)
        return
      }
      if (payload.variant.length === 0) {
        message.error('Vui lòng thêm ít nhất một biến thể và upload ảnh')
        setSubmitting(false)
        return
      }

      await addLogoEmblem(payload)
      message.success('Đã thêm mẫu logo')
      form.resetFields()
      form.setFieldsValue({ variant: [{}] })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tạo mẫu thất bại'
      message.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>QUẢN LÝ MẪU LOGO</Typography.Title>
      <Card>
        <Form<FormValues>
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ variant: [{}] }}
        >
          <Form.Item name="category" label="Danh mục" rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}> 
            <Select
              showSearch
              allowClear
              placeholder="Chọn danh mục"
              options={[
                { label: 'door', value: 'door' },
                { label: 'house', value: 'house' },
                { label: 'gear', value: 'gear' },
                { label: 'lock', value: 'lock' },
                { label: 'rolling door', value: 'rolling door' },
                { label: 'roof', value: 'roof' },
                { label: 'shield', value: 'shield' },
                { label: 'window', value: 'window' },
                { label: 'building', value: 'building' },
                { label: 'abstract', value: 'abstract' },
              ]}
              filterOption={(input, option) => (option?.label as string).toLowerCase().includes(input.toLowerCase())}
            />
          </Form.Item>

          <Divider orientation="left">Biến thể (Variants)</Divider>
          <Form.List name="variant">
            {(fields, { add, remove }) => (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                {fields.map((field, index) => (
                  <Card key={field.key} size="small">
                    <Space direction="vertical" style={{ width: '100%' }} size="small">
                      <Space.Compact style={{ width: '100%' }}>
                        <Form.Item
                          name={[field.name, 'variantName']}
                          style={{ flex: 1, marginBottom: 0 }}
                          rules={[{ required: true, message: 'Nhập tên biến thể' }]}> 
                          <Input placeholder="Tên biến thể" />
                        </Form.Item>
                        <Form.Item name={[field.name, 'url']} style={{ flex: 1, marginBottom: 0 }} rules={[{ required: true, message: 'Cần upload logo' }]}> 
                          <Input placeholder="URL logo (tự điền sau khi upload)" readOnly />
                        </Form.Item>
                      </Space.Compact>

                      <Form.Item noStyle shouldUpdate>
                        {() => {
                          const url: string | undefined = form.getFieldValue(['variant', field.name, 'url'])
                          return url ? (
                            <Image width={120} src={url} alt="preview" style={{ borderRadius: 6 }} />
                          ) : null
                        }}
                      </Form.Item>

                      <Space>
                        <Upload
                          accept="image/*"
                          maxCount={1}
                          showUploadList={false}
                          customRequest={async (options) => {
                            const { file, onError, onSuccess } = options
                            try {
                              await handleUpload(index, file as File)
                              onSuccess && onSuccess({}, new XMLHttpRequest())
                            } catch (e) {
                              onError && onError(e as any)
                            }
                          }}
                        >
                          <Button icon={<UploadOutlined />}>Upload logo</Button>
                        </Upload>
                        {fields.length > 1 && (
                          <Button danger icon={<DeleteOutlined />} onClick={() => remove(field.name)}>
                            Xoá biến thể
                          </Button>
                        )}
                      </Space>
                    </Space>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add({})} icon={<PlusOutlined />}>Thêm biến thể</Button>
              </Space>
            )}
          </Form.List>

          <Divider />
          <Space>
            <Button type="primary" htmlType="submit" loading={submitting}>Lưu mẫu</Button>
            <Button onClick={() => form.resetFields()}>Xoá form</Button>
          </Space>
        </Form>
      </Card>
    </div>
  )
}
