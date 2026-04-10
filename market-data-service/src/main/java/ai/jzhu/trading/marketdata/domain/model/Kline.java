package ai.jzhu.trading.marketdata.domain.model;

public record Kline(
        String date,
        double open,
        double high,
        double low,
        double close,
        long volume
) {
}