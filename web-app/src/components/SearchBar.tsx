import React, { useState, useEffect } from 'react';
import { SearchParams } from '../types';

interface SearchBarProps {
  onSearch: (params: SearchParams) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  // 计算默认日期
  const today = new Date();
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(today.getFullYear() - 5);

  // 格式化日期为 YYYY-MM-DD
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  // 状态管理
  const [symbol, setSymbol] = useState<string>('TSLA');
  const [market, setMarket] = useState<string>('us');
  const [period, setPeriod] = useState<string>('daily');
  const [startDate, setStartDate] = useState<string>(formatDate(fiveYearsAgo));
  const [endDate, setEndDate] = useState<string>(formatDate(today));

  // 处理搜索按钮点击
  const handleSearch = () => {
    onSearch({
      symbol,
      market,
      period,
      startDate,
      endDate
    });
  };

  // 处理回车键
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="card">
      <div className="row g-3 align-items-end">
        <div className="col-md-2">
          <label htmlFor="symbol" className="form-label">股票代码</label>
          <input
            type="text"
            id="symbol"
            className="form-control"
            placeholder="输入代码"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>
        <div className="col-md-1">
          <label htmlFor="market" className="form-label">市场</label>
          <select
            id="market"
            className="form-select"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
          >
            <option value="us">美股</option>
            <option value="cn">A股</option>
          </select>
        </div>
        <div className="col-md-1">
          <label htmlFor="period" className="form-label">周期</label>
          <select
            id="period"
            className="form-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="daily">日K</option>
            <option value="weekly">周K</option>
            <option value="monthly">月K</option>
          </select>
        </div>
        <div className="col-md-2">
          <label htmlFor="startDate" className="form-label">开始日期</label>
          <input
            type="date"
            id="startDate"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <label htmlFor="endDate" className="form-label">结束日期</label>
          <input
            type="date"
            id="endDate"
            className="form-control"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <button
            className="btn btn-primary w-100"
            onClick={handleSearch}
          >
            查询
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
