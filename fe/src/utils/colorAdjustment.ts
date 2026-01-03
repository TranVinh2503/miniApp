export function adjustEmblemColor(imageUrl: string, targetColor: string): string {
  // For now, we'll add color as a query parameter
  // Backend should handle the actual color adjustment
  const url = new URL(imageUrl, window.location.origin)
  url.searchParams.set("color", targetColor)
  return url.toString()
}

export function extractMainColor(colors: string[]): string {
  // Get the first color or default to blue
  if (colors && colors.length > 0) {
    const color = colors[0].toLowerCase()
    // Convert color names to hex if needed
    const colorMap: Record<string, string> = {
      red: "#EF4444",
      blue: "#3B82F6",
      green: "#10B981",
      yellow: "#F59E0B",
      purple: "#8B5CF6",
      orange: "#F97316",
      pink: "#EC4899",
      black: "#000000",
      white: "#FFFFFF",
    }
    return colorMap[color] || color
  }
  return "#3B82F6" // Default blue
}

export function generateSloganSuggestions(brandName: string, services: string[]): string[] {
  const templates = [
    `${brandName} - Đồng hành cùng bạn`,
    `${services[0] || "Dịch vụ"} chuyên nghiệp`,
    `Chất lượng - Uy tín - ${brandName}`,
    `${brandName} - Giải pháp tối ưu`,
    `Tin cậy mọi lúc mọi nơi`,
  ]
  return templates
}
