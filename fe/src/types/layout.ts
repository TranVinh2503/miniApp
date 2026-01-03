export interface LayoutCategory {
  categoryID: string
  categoryName: string
  state?: string
}

export interface LayoutCategoryResponse {
  results: LayoutCategory[]
}

export interface Layout {
  layoutID: string
  layoutURL: string
  layoutMetadataUrl: string
  fields?: string[]
}

export interface LayoutListResponse {
  categoryID: string
  categoryName: string
  results: Layout[]
  state: string
}

export interface SelectedLayout {
  layout: Layout
  categoryName: string
}

export interface ComponentPosition {
  // SVG attributes from metadata
  [key: string]: any
}

export interface LayoutComponents {
  branding?: ComponentPosition
  slogan?: ComponentPosition
  logo?: ComponentPosition
  phone_number?: ComponentPosition
  services?: ComponentPosition
  address?: ComponentPosition
}

export interface EditableElement {
  id: string
  type: string
  placeholder: string
  label: string
  font?: {
    family: string
    size: number
    color: string
    weight: string
  }
  path?: string
  position_hint?: string
  default_url?: string
  x?: number
  y?: number
  width?: number
  height?: number
}

export interface LayoutDetails {
  layoutId: string
  categoryName: string
  state: string
  svg_url: string
  width: number
  height: number
  editable_elements: EditableElement[]
}
