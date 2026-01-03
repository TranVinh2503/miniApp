export interface CustomizationSettings {
  brandName: string
  slogan: string
  address: string
  phone: string

  // Font settings
  fontFamily: string
  fontSize: {
    brandName: number
    slogan: number
    address: number
    phone: number
  }

  // Color settings
  colors: {
    background: string
    brandName: string
    slogan: string
    address: string
    phone: string
    logo: string
  }
}

export const APPROVED_FONTS = [
  { name: "Arial", value: "Arial, sans-serif" },
  { name: "Helvetica", value: "Helvetica, sans-serif" },
  { name: "Times New Roman", value: "'Times New Roman', serif" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Verdana", value: "Verdana, sans-serif" },
  { name: "Courier New", value: "'Courier New', monospace" },
  { name: "Roboto", value: "Roboto, sans-serif" },
  { name: "Open Sans", value: "'Open Sans', sans-serif" },
  { name: "Lato", value: "Lato, sans-serif" },
  { name: "Montserrat", value: "Montserrat, sans-serif" },
]
