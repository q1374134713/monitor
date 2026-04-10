package ai.jzhu.trading.marketdata.application.usecase;

import ai.jzhu.trading.marketdata.domain.model.Kline;
import ai.jzhu.trading.marketdata.domain.port.KlineRepository;
import ai.jzhu.trading.marketdata.domain.port.MarketDataProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class GetKlineUseCase {

    private static final Logger logger = LoggerFactory.getLogger(GetKlineUseCase.class);

    private final KlineRepository klineRepository;
    private final MarketDataProvider marketDataProvider;

    public GetKlineUseCase(KlineRepository klineRepository, MarketDataProvider marketDataProvider) {
        this.klineRepository = klineRepository;
        this.marketDataProvider = marketDataProvider;
    }

    public List<Kline> getKline(
            String symbol,
            String market,
            String period,
            LocalDate startDate,
            LocalDate endDate
    ) {
        // 1. 从数据库查询
        List<Kline> klines = klineRepository.findBySymbolAndMarketAndDateRange(
                symbol, market, startDate, endDate, period
        );

        if (!klines.isEmpty()) {
            logger.info("从数据库读取 K 线数据: symbol={}, market={}, period={}, count={}",
                    symbol, market, period, klines.size());
            return klines;
        }

        // 2. 数据库无数据，调用外部 API
        logger.info("数据库无缓存，从 FMP API 获取 K 线数据: symbol={}, startDate={}, endDate={}",
                symbol, startDate, endDate);
        klines = marketDataProvider.getKlineData(symbol, startDate, endDate);

        // 3. 将数据写入数据库
        if (!klines.isEmpty()) {
            logger.info("将 K 线数据写入数据库: symbol={}, market={}, period={}, count={}",
                    symbol, market, period, klines.size());
            klineRepository.batchSave(klines, symbol, market, period);
        }

        return klines;
    }
}