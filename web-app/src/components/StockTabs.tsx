import React from 'react';
import { StockTab } from '../types';

interface StockTabsProps {
  tabs: StockTab[];
  activeTabId: string;
  onTabClick: (tab: StockTab) => void;
  onTabDelete: (tabId: string) => void;
}

const StockTabs: React.FC<StockTabsProps> = ({ tabs, activeTabId, onTabClick, onTabDelete }) => {
  // 获取市场中文名称
  const getMarketName = (market: string): string => {
    return market === 'us' ? '美股' : 'A股';
  };

  // 获取周期中文名称
  const getPeriodName = (period: string): string => {
    switch (period) {
      case 'daily': return '日K';
      case 'weekly': return '周K';
      case 'monthly': return '月K';
      default: return period;
    }
  };

  if (tabs.length === 0) {
    return <div className="mb-3"></div>;
  }

  return (
    <div className="mb-3">
      <div className="d-flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`d-flex align-items-center px-3 py-1 rounded-full border ${activeTabId === tab.id ? 'border-primary bg-primary bg-opacity-10' : 'border-gray-600'}`}
            style={{ cursor: 'pointer' }}
            onClick={() => onTabClick(tab)}
          >
            <span className="me-2">{tab.symbol}</span>
            <span className="me-2 text-xs text-gray-400">{getMarketName(tab.market)}</span>
            <button
              className="ml-2 text-gray-400 hover:text-red-500"
              onClick={(e) => {
                e.stopPropagation();
                onTabDelete(tab.id);
              }}
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StockTabs;
