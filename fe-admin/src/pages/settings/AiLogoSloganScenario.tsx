import { useEffect, useState } from 'react'
import { Typography, Card, Form, Input, Button, Space, message } from 'antd'
import { getLogoPromptSettings, updateLogoPromptSettings, resetLogoPrompt } from '../../api/chat'

type FormValues = { prompt: string }

export default function AiLogoSloganScenario() {
  const [form] = Form.useForm<FormValues>()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await getLogoPromptSettings()
      form.setFieldsValue({ prompt: res.prompt })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Load failed'
      message.error(msg)
    } finally {
      setLoading(false)
    }
  }

  async function onSave(values: FormValues) {
    setSaving(true)
    try {
      await updateLogoPromptSettings({ prompt: values.prompt })
      message.success('Đã lưu prompt')
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed'
      message.error(msg)
    } finally {
      setSaving(false)
    }
  }

  async function onReset() {
    setResetting(true)
    try {
      const res = await resetLogoPrompt()
      message.success('Đã reset về mặc định')
      form.setFieldsValue({ prompt: res.prompt })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Reset failed'
      message.error(msg)
    } finally {
      setResetting(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>KỊCH BẢN AI LOGO SLOGAN</Typography.Title>
      <Card loading={loading}>
        <Form<FormValues> form={form} layout="vertical" onFinish={onSave}>
          <Form.Item name="prompt" label="Prompt" rules={[{ required: true, message: 'Vui lòng nhập prompt' }]}>
            <Input.TextArea rows={12} placeholder="Nhập prompt..." allowClear />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={saving}>Lưu</Button>
            <Button onClick={onReset} loading={resetting}>Reset về mặc định</Button>
          </Space>
        </Form>
      </Card>
    </div>
  )
}
