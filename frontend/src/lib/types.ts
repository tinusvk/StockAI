export interface Transaction {
  id?: number;
  date: string;
  time?: string;
  product_name: string;
  isin?: string;
  exchange?: string;
  quantity: number;
  price: number;
  currency: string;
  transaction_costs: number;
  total: number;
  import_batch_id?: string;
  created_at?: string;
}

export interface Holding {
  isin: string;
  product_name: string;
  ticker_symbol?: string;
  total_quantity: number;
  average_cost_basis: number;
  total_invested: number;
  sector?: string;
  asset_type: string;
  current_price?: number;
  current_value?: number;
  gain_loss?: number;
  gain_loss_pct?: number;
}

export interface PortfolioSummary {
  total_invested: number;
  total_current_value: number;
  total_gain_loss: number;
  total_gain_loss_pct: number;
  holdings_count: number;
  allocation: AllocationItem[];
}

export interface AllocationItem {
  isin: string;
  name: string;
  value: number;
  weight: number;
}

export interface ImportPreview {
  batch_id: string;
  filename: string;
  transactions: Transaction[];
  row_count: number;
  warnings: string[];
}

export interface ChartDataPoint {
  date: string;
  values: Record<string, number | null>;
}

export interface UserSettings {
  risk_tolerance: string;
  investment_horizon: string;
  portfolio_currency: string;
  benchmark_indices: string[];
  anthropic_api_key: string;
}

export interface SSEEvent {
  type: "text" | "thinking" | "thinking_start" | "text_start" | "cached" | "error" | "status";
  content?: string;
}
