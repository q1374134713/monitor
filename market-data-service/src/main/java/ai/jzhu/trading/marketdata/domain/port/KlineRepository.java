package ai.jzhu.trading.marketdata.domain.port;

import ai.jzhu.trading.marketdata.domain.model.Kline;

import java.time.LocalDate;
import java.util.List;

public interface KlineRepository {
    List<Kline> findBySymbolAndMarketAndDateRange(
            String symbol,
            String market,
            LocalDate startDate,
            LocalDate endDate,
            String period
    );

    void batchSave(List<Kline> klines, String symbol, String market, String period);
}