import { baseUrl, getApiUrl } from "../config/env";

export type BrandingReportItem = {
  session_id: string;
  dealer_id: string;
  brand_name_full: string;
  location: {
    number?: string;
    street?: string;
    ward?: string;
    city?: string;
  };
  main_services?: string[];
  product_portfolio?: { product: string; rate: number }[];
  target_customers?: string[];
  competitive_advantage?: string[];
  core_values?: string[];
  slogan?: string;
  future_vision?: string[];
  logo_style?: string[];
  main_color?: string[];
  revenue?: string[];
};

export type BrandingReportResponse = {
  metadata: {
    currentPage: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
  };
  data: BrandingReportItem[];
};

export type BrandingReportQuery = {
  dealer_id?: string;
  brand_name?: string;
  "location.city"?: string;
  "location.ward"?: string;
  page?: number;
  limit?: number;
  sorting?: "ASC" | "DES" | "ASD" | "DESC" | string; // server spelling may vary
};

function toQueryString(q: BrandingReportQuery): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === null || v === "") continue;
    params.set(k, String(v));
  }
  return params.toString();
}

// Mock sample for dev when no baseUrl provided
const MOCK: BrandingReportResponse = {
  metadata: { currentPage: 1, pageSize: 3, totalPages: 5, totalCount: 15 },
  data: [
    {
      session_id: "52",
      dealer_id: "0000000027",
      brand_name_full: "Holly Streich",
      location: { number: "53", street: "2183 Maximillia Overpass", ward: "veniam ipsum", city: "Agustinchester" },
      main_services: ["deserunt", "fugiat aliquip commodo qui eu"],
      product_portfolio: [
        { product: "enim", rate: 37 },
        { product: "eu nulla est culpa", rate: 80 },
        { product: "aliquip anim", rate: 52 },
      ],
      target_customers: ["pariatur in", "ex irure veniam minim et", "fugiat labore do consequat"],
      competitive_advantage: ["vindico"],
      core_values: ["Ut dolor exercitation anim", "laboris", "sit ea deserunt ad est"],
      slogan: "et deserunt amet anim",
      future_vision: ["amet", "officia occaecat Excepteur culpa"],
      logo_style: ["https://avatars.githubusercontent.com/u/10542160"],
      main_color: ["fuchsia", "indigo"],
      revenue: ["culpa eiusmod in", "ex velit"],
    },
    {
      session_id: "83",
      dealer_id: "0000000080",
      brand_name_full: "Jill Kuvalis",
      location: { number: "64", street: "3159 S 8th Street", ward: "esse", city: "Corineboro" },
      main_services: ["enim", "est ad aliquip dolore", "exercitation sed"],
      product_portfolio: [
        { product: "pariatur fugiat esse irure", rate: 31 },
        { product: "nulla ea qui consequat", rate: 58 },
      ],
      target_customers: ["in officia non incididunt"],
      competitive_advantage: ["caelum", "omnis"],
      core_values: ["sunt do Lorem", "id dolor pariatur", "nostrud dolore ex Ut"],
      slogan: "reprehenderit sed nisi",
      future_vision: ["Duis", "ad pariatur", "mollit"],
      logo_style: [
        "https://avatars.githubusercontent.com/u/61601830",
        "https://avatars.githubusercontent.com/u/13929333",
        "https://avatars.githubusercontent.com/u/73194732",
      ],
      main_color: ["indigo"],
      revenue: ["in adipisicing", "do in"],
    },
    {
      session_id: "1",
      dealer_id: "0000000060",
      brand_name_full: "Dora Donnelly",
      location: { number: "76", street: "67962 Leannon Burg", ward: "voluptate fugiat culpa", city: "Port Trisha" },
      main_services: ["reprehenderit Lorem tempor veniam", "reprehenderit sunt est"],
      product_portfolio: [{ product: "enim culpa aliquip non veniam", rate: 79 }],
      target_customers: ["occaecat ea commodo do non", "consequat consectetur"],
      competitive_advantage: ["charisma", "nesciunt", "antea"],
      core_values: ["ut eiusmod", "ullamco laborum magna"],
      slogan: "nisi irure quis",
      future_vision: ["sunt anim", "adipisicing esse laborum nostrud voluptate"],
      logo_style: ["https://avatars.githubusercontent.com/u/62389734", "https://avatars.githubusercontent.com/u/33779253"],
      main_color: ["lime"],
      revenue: ["reprehenderit nisi ipsum"],
    },
  ],
};

function applyClientSideFilter(
  res: BrandingReportResponse,
  q: BrandingReportQuery
): BrandingReportResponse {
  let rows = [...res.data];
  if (q.dealer_id) rows = rows.filter((r) => r.dealer_id.includes(q.dealer_id!));
  if (q.brand_name)
    rows = rows.filter((r) => r.brand_name_full.toLowerCase().includes(q.brand_name!.toLowerCase()));
  if (q["location.city"]) rows = rows.filter((r) => r.location.city?.includes(q["location.city"]!));
  if (q["location.ward"]) rows = rows.filter((r) => r.location.ward?.includes(q["location.ward"]!));

  // sorting by brand_name_full as default example
  const order = String(q.sorting || "").toUpperCase();
  if (order === "ASC" || order === "ASD" || order === "DESC" || order === "DES") {
    rows.sort((a, b) => a.brand_name_full.localeCompare(b.brand_name_full));
    if (order === "DESC" || order === "DES") rows.reverse();
  }

  const page = q.page && q.page > 0 ? q.page : 1;
  const limit = q.limit && q.limit > 0 ? q.limit : res.metadata.pageSize;
  const start = (page - 1) * limit;
  const sliced = rows.slice(start, start + limit);

  return {
    metadata: {
      currentPage: page,
      pageSize: limit,
      totalCount: rows.length,
      totalPages: Math.ceil(rows.length / limit) || 1,
    },
    data: sliced,
  };
}

export async function fetchBrandingReport(
  query: BrandingReportQuery,
  token: string | null
): Promise<BrandingReportResponse> {
  // If no baseUrl, return mock filtered client-side
  if (!baseUrl) {
    return applyClientSideFilter(MOCK, {
      page: 1,
      limit: MOCK.metadata.pageSize,
      ...query,
    });
  }

  const qs = toQueryString(query);
  const url = getApiUrl(`/api/v1/report/branding${qs ? `?${qs}` : ""}`);
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Accept: 'application/json',
      Authorization: token ? `Bearer ${token}` : "",
      'ngrok-skip-browser-warning': 'true',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as BrandingReportResponse;
}
