export interface Location {
  number: string
  street: string
  ward: string
  city: string
}

export interface ProductPortfolio {
  product: string
  rate: number | string // Backend can return either number or string
}

export interface BrandingProfile {
  session_id: string
  dealer_id: string
  brand_name_full: string
  location: Location
  main_services: string[]
  product_portfolio: ProductPortfolio[]
  target_customers: string[]
  competitive_advantage: string[]
  core_values: string[]
  slogan: string
  future_vision: string[]
  logo_style: string[]
  main_color: string[]
  revenue: string[]
}
