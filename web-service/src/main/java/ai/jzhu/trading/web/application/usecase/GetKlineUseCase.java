package ai.jzhu.trading.web.application.usecase;

import ai.jzhu.trading.common.dto.KlineResponse;
import ai.jzhu.trading.web.domain.port.MarketDataPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class GetKlineUseCase {

    private static final Logger logger = LoggerFactory.getLogger(GetKlineUseCase.class);

    private final MarketDataPort marketDataPort;

    public GetKlineUseCase(MarketDataPort marketDataPort) {
        this.marketDataPort = marketDataPort;
    }

    public List<KlineResponse> getKline(
            String symbol,
            String market,
            String period,
            LocalDate startDate,
            LocalDate endDate
    ) {
        logger.info("转发 K 线查询请求: symbol={}, market={}, period={}, startDate={}, endDate={}",
                symbol, market, period, startDate, endDate);

        List<KlineResponse> klines = marketDataPort.getKline(symbol, market, period, startDate, endDate);

        logger.info("转发 K 线查询响应: symbol={}, count={}", symbol, klines.size());
        return klines;
    }
}