import React, { useState } from 'react';
import SearchBar from '../components/SearchBar';
import StockTabs from '../components/StockTabs';
import KlineChart from '../components/KlineChart';
import api from '../api';
import { KlineData, StockTab, SearchParams } from '../types';

const KlinePage: React.FC = () => {
  // 状态管理
  const [klines, setKlines] = useState<KlineData[]>([]);
  const [tabs, setTabs] = useState<StockTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // 处理搜索
  const handleSearch = async (params: SearchParams) => {
    setLoading(true);
    setError('');

    try {
      // 调用 API
      const response = await api.get('/kline', {
        params: {
          symbol: params.symbol,
          market: params.market,
          period: params.period,
          startDate: params.startDate,
          endDate: params.endDate
        }
      });

      const klineData: KlineData[] = response;
      setKlines(klineData);

      // 创建新标签
      const newTab: StockTab = {
        id: `${params.symbol}-${Date.now()}`,
        symbol: params.symbol,
        market: params.market,
        period: params.period,
        startDate: params.startDate,
        endDate: params.endDate
      };

      // 检查是否已存在相同的标签
      const existingTab = tabs.find(tab => 
        tab.symbol === params.symbol && 
        tab.market === params.market && 
        tab.period === params.period
      );

      if (existingTab) {
        // 更新现有标签
        const updatedTabs = tabs.map(tab => 
          tab.id === existingTab.id ? { ...tab, startDate: params.startDate, endDate: params.endDate } : tab
        );
        setTabs(updatedTabs);
        setActiveTabId(existingTab.id);
      } else {
        // 添加新标签
        const updatedTabs = [...tabs, newTab];
        setTabs(updatedTabs);
        setActiveTabId(newTab.id);
      }
    } catch (err) {
      console.error('获取 K 线数据失败:', err);
      setError('获取 K 线数据失败，请检查网络连接或 API 服务是否正常');
    } finally {
      setLoading(false);
    }
  };

  // 处理标签点击
  const handleTabClick = async (tab: StockTab) => {
    setLoading(true);
    setError('');

    try {
      // 调用 API
      const response = await api.get('/kline', {
        params: {
          symbol: tab.symbol,
          market: tab.market,
          period: tab.period,
          startDate: tab.startDate,
          endDate: tab.endDate
        }
      });

      const klineData: KlineData[] = response;
      setKlines(klineData);
      setActiveTabId(tab.id);
    } catch (err) {
      console.error('获取 K 线数据失败:', err);
      setError('获取 K 线数据失败，请检查网络连接或 API 服务是否正常');
    } finally {
      setLoading(false);
    }
  };

  // 处理标签删除
  const handleTabDelete = (tabId: string) => {
    const updatedTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(updatedTabs);

    // 如果删除的是当前活跃标签，切换到第一个标签
    if (activeTabId === tabId && updatedTabs.length > 0) {
      handleTabClick(updatedTabs[0]);
    } else if (updatedTabs.length === 0) {
      setKlines([]);
      setActiveTabId('');
    }
  };

  return (
    <div className="container-fluid p-4">
      <SearchBar onSearch={handleSearch} />
      
      <StockTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onTabClick={handleTabClick}
        onTabDelete={handleTabDelete}
      />

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">
          加载中...
        </div>
      ) : klines.length > 0 ? (
        <>
          <div className="mb-3 text-center text-sm text-gray-400">
            共 {klines.length} 条数据
          </div>
          <KlineChart
            symbol={tabs.find(tab => tab.id === activeTabId)?.symbol || ''}
            klines={klines}
            height="600px"
          />
        </>
      ) : (
        <div className="loading">
          请输入股票代码并点击查询
        </div>
      )}
    </div>
  );
};

export default KlinePage;
