package ai.jzhu.trading.marketdata.infrastructure.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Value("${fmp.base-url}")
    private String fmpBaseUrl;

    @Bean
    public WebClient fmpWebClient() {
        return WebClient.builder()
                .baseUrl(fmpBaseUrl)
                .build();
    }
}