package ai.jzhu.trading.marketdata.infrastructure.external.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record FmpHistoricalResponse(
        String symbol,
        @JsonProperty("historical") List<FmpDailyPrice> historical
) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record FmpDailyPrice(
            String date,
            double open,
            double high,
            double low,
            double close,
            long volume
    ) {
    }
}