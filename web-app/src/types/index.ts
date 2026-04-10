// K 线数据接口
export interface KlineData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 股票标签接口
export interface StockTab {
  id: string;
  symbol: string;
  market: string;
  period: string;
  startDate: string;
  endDate: string;
}

// 搜索参数接口
export interface SearchParams {
  symbol: string;
  market: string;
  period: string;
  startDate: string;
  endDate: string;
}
