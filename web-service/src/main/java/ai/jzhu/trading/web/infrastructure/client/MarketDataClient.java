package ai.jzhu.trading.web.infrastructure.client;

import ai.jzhu.trading.common.dto.KlineResponse;
import ai.jzhu.trading.web.domain.port.MarketDataPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@Component
public class MarketDataClient implements MarketDataPort {

    private static final Logger logger = LoggerFactory.getLogger(MarketDataClient.class);

    private final WebClient webClient;
    private final String marketDataServiceUrl;

    public MarketDataClient(WebClient webClient, @Value("${service.market-data.url}") String marketDataServiceUrl) {
        this.webClient = webClient;
        this.marketDataServiceUrl = marketDataServiceUrl;
    }

    @Override
    public List<KlineResponse> getKline(String symbol, String market, String period, LocalDate startDate, LocalDate endDate) {
        try {
            return webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path(marketDataServiceUrl + "/api/market-data/kline")
                            .queryParam("symbol", symbol)
                            .queryParam("market", market)
                            .queryParam("period", period)
                            .queryParam("startDate", startDate)
                            .queryParam("endDate", endDate)
                            .build()
                    )
                    .retrieve()
                    .bodyToFlux(KlineResponse.class)
                    .collectList()
                    .block();
        } catch (WebClientResponseException e) {
            logger.error("调用 market-data-service 失败: status={}, message={}",
                    e.getStatusCode(), e.getResponseBodyAsString());
            // 下游服务不可用时返回空列表
            return Collections.emptyList();
        } catch (Exception e) {
            logger.error("调用 market-data-service 失败", e);
            return Collections.emptyList();
        }
    }
}