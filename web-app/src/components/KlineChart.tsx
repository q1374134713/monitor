import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { KlineData } from '../types';

interface KlineChartProps {
  symbol: string;
  klines: KlineData[];
  height?: string;
}

const KlineChart: React.FC<KlineChartProps> = ({ symbol, klines, height = '600px' }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // 初始化 ECharts 实例
    chartInstance.current = echarts.init(chartRef.current);

    // 处理窗口 resize
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!chartInstance.current || klines.length === 0) return;

    // 准备 K 线数据
    const klineData = klines.map(item => [
      item.date,
      item.open,
      item.close,
      item.low,
      item.high
    ]);

    // 准备成交量数据
    const volumeData = klines.map(item => [
      item.date,
      item.volume,
      item.close > item.open ? 1 : 0 // 1 表示阳线，0 表示阴线
    ]);

    // 图表配置
    const option = {
      backgroundColor: 'transparent',
      title: {
        text: symbol,
        left: 'center',
        textStyle: {
          color: '#e6edf3'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        },
        formatter: function(params: any) {
          const klineData = params[0].data;
          const volumeData = params[1].data;
          return `
            <div style="padding: 10px">
              <div>日期: ${klineData[0]}</div>
              <div>开盘: ${klineData[1].toFixed(2)}</div>
              <div>收盘: ${klineData[2].toFixed(2)}</div>
              <div>最低: ${klineData[3].toFixed(2)}</div>
              <div>最高: ${klineData[4].toFixed(2)}</div>
              <div>成交量: ${volumeData[1].toLocaleString()}</div>
            </div>
          `;
        }
      },
      legend: {
        data: ['K线'],
        textStyle: {
          color: '#e6edf3'
        },
        top: 30
      },
      grid: [
        {
          left: '3%',
          right: '4%',
          height: '70%',
          top: '15%'
        },
        {
          left: '3%',
          right: '4%',
          height: '20%',
          top: '85%'
        }
      ],
      xAxis: [
        {
          type: 'category',
          data: klines.map(item => item.date),
          boundaryGap: false,
          axisLine: {
            lineStyle: {
              color: '#30363d'
            }
          },
          axisLabel: {
            color: '#8b949e'
          },
          splitLine: {
            show: false
          }
        },
        {
          type: 'category',
          data: klines.map(item => item.date),
          gridIndex: 1,
          boundaryGap: false,
          axisLine: {
            lineStyle: {
              color: '#30363d'
            }
          },
          axisLabel: {
            color: '#8b949e'
          },
          splitLine: {
            show: false
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          scale: true,
          splitNumber: 4,
          axisLine: {
            lineStyle: {
              color: '#30363d'
            }
          },
          axisLabel: {
            color: '#8b949e'
          },
          splitLine: {
            lineStyle: {
              color: '#30363d',
              opacity: 0.3
            }
          }
        },
        {
          type: 'value',
          scale: true,
          gridIndex: 1,
          splitNumber: 2,
          axisLine: {
            lineStyle: {
              color: '#30363d'
            }
          },
          axisLabel: {
            color: '#8b949e'
          },
          splitLine: {
            lineStyle: {
              color: '#30363d',
              opacity: 0.3
            }
          }
        }
      ],
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0, 1],
          start: 0,
          end: 100
        },
        {
          show: true,
          xAxisIndex: [0, 1],
          type: 'slider',
          bottom: '0%',
          height: '10%',
          borderColor: '#30363d',
          fillerColor: 'rgba(37, 99, 235, 0.1)',
          handleStyle: {
            color: '#2563eb'
          },
          textStyle: {
            color: '#8b949e'
          }
        }
      ],
      series: [
        {
          name: 'K线',
          type: 'candlestick',
          data: klineData,
          itemStyle: {
            color: '#ef4444', // 阳线颜色
            color0: '#22c55e', // 阴线颜色
            borderColor: '#ef4444', // 阳线边框颜色
            borderColor0: '#22c55e' // 阴线边框颜色
          }
        },
        {
          name: '成交量',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: volumeData.map(item => [item[0], item[1]]),
          itemStyle: {
            color: function(params: any) {
              const isRising = volumeData[params.dataIndex][2] === 1;
              return isRising ? '#ef4444' : '#22c55e';
            }
          }
        }
      ]
    };

    // 设置图表配置
    chartInstance.current.setOption(option);
  }, [symbol, klines]);

  return (
    <div className="card">
      <div ref={chartRef} style={{ height, width: '100%' }} />
    </div>
  );
};

export default KlineChart;
