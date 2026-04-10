package ai.jzhu.trading.marketdata.presentation.controller;

import ai.jzhu.trading.common.dto.KlineResponse;
import ai.jzhu.trading.marketdata.application.usecase.GetKlineUseCase;
import ai.jzhu.trading.marketdata.domain.model.Kline;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/market-data")
public class MarketDataController {

    private static final Logger logger = LoggerFactory.getLogger(MarketDataController.class);

    private final GetKlineUseCase getKlineUseCase;

    public MarketDataController(GetKlineUseCase getKlineUseCase) {
        this.getKlineUseCase = getKlineUseCase;
    }

    @GetMapping("/kline")
    public List<KlineResponse> getKline(
            @RequestParam String symbol,
            @RequestParam(defaultValue = "us") String market,
            @RequestParam(defaultValue = "daily") String period,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate
    ) {
        // 如果没有指定日期范围，设置默认值
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        logger.info("接收 K 线查询请求: symbol={}, market={}, period={}, startDate={}, endDate={}",
                symbol, market, period, startDate, endDate);

        List<Kline> klines = getKlineUseCase.getKline(symbol, market, period, startDate, endDate);

        // 转换为响应 DTO
        List<KlineResponse> responses = klines.stream()
                .map(kline -> new KlineResponse(
                        kline.date(),
                        kline.open(),
                        kline.high(),
                        kline.low(),
                        kline.close(),
                        kline.volume()
                ))
                .collect(Collectors.toList());

        logger.info("返回 K 线数据: symbol={}, count={}", symbol, responses.size());
        return responses;
    }
}