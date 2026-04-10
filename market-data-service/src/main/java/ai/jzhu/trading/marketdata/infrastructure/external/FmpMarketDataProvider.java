package ai.jzhu.trading.marketdata.infrastructure.external;

import ai.jzhu.trading.marketdata.domain.model.Kline;
import ai.jzhu.trading.marketdata.domain.port.MarketDataProvider;
import ai.jzhu.trading.marketdata.infrastructure.external.dto.FmpHistoricalResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class FmpMarketDataProvider implements MarketDataProvider {

    private static final Logger logger = LoggerFactory.getLogger(FmpMarketDataProvider.class);

    private final WebClient webClient;
    private final String apiKey;

    public FmpMarketDataProvider(WebClient fmpWebClient, @Value("${fmp.api-key}") String apiKey) {
        this.webClient = fmpWebClient;
        this.apiKey = apiKey;
    }

    @Override
    public List<Kline> getKlineData(String symbol, LocalDate startDate, LocalDate endDate) {
        try {
            FmpHistoricalResponse response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/historical-price-full/{symbol}")
                            .queryParam("apikey", apiKey)
                            .queryParam("from", startDate.toString())
                            .queryParam("to", endDate.toString())
                            .build(symbol)
                    )
                    .retrieve()
                    .bodyToMono(FmpHistoricalResponse.class)
                    .block();

            if (response == null || response.historical() == null) {
                logger.warn("FMP API 返回空数据: symbol={}", symbol);
                return List.of();
            }

            // FMP 返回的数据是倒序（最新在前），需要反转为正序（最早在前）
            List<Kline> klines = response.historical().stream()
                    .map(price -> new Kline(
                            price.date(),
                            price.open(),
                            price.high(),
                            price.low(),
                            price.close(),
                            price.volume()
                    ))
                    .collect(Collectors.toList());

            // 反转列表，使最早的日期在前
            List<Kline> reversedKlines = new ArrayList<>(klines);
            java.util.Collections.reverse(reversedKlines);

            logger.info("FMP API 成功获取 K 线数据: symbol={}, count={}", symbol, reversedKlines.size());
            return reversedKlines;

        } catch (WebClientResponseException e) {
            logger.error("FMP API 调用失败: symbol={}, status={}, message={}",
                    symbol, e.getStatusCode(), e.getResponseBodyAsString());
            // API 限流或其他错误，返回空列表
            return List.of();
        } catch (Exception e) {
            logger.error("获取 K 线数据失败: symbol={}", symbol, e);
            return List.of();
        }
    }
}