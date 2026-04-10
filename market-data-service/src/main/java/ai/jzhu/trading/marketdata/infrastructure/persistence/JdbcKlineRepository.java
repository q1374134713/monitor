package ai.jzhu.trading.marketdata.infrastructure.persistence;

import ai.jzhu.trading.marketdata.domain.model.Kline;
import ai.jzhu.trading.marketdata.domain.port.KlineRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Repository
public class JdbcKlineRepository implements KlineRepository {

    private static final Logger logger = LoggerFactory.getLogger(JdbcKlineRepository.class);
    private final JdbcTemplate jdbcTemplate;
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public JdbcKlineRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<Kline> findBySymbolAndMarketAndDateRange(String symbol, String market, LocalDate startDate, LocalDate endDate, String period) {
        String tableName = getTableNameByPeriod(period);
        String sql = String.format(
                "SELECT time, open, high, low, close, volume FROM %s WHERE symbol = ? AND market = ? AND time BETWEEN ? AND ? ORDER BY time ASC",
                tableName
        );

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            String date = rs.getTimestamp(1).toLocalDateTime().toLocalDate().format(DATE_FORMATTER);
            double open = rs.getDouble(2);
            double high = rs.getDouble(3);
            double low = rs.getDouble(4);
            double close = rs.getDouble(5);
            long volume = rs.getLong(6);
            return new Kline(date, open, high, low, close, volume);
        }, symbol, market, startDate, endDate);
    }

    @Override
    public void batchSave(List<Kline> klines, String symbol, String market, String period) {
        if (klines.isEmpty()) {
            return;
        }

        String tableName = getTableNameByPeriod(period);
        String sql = String.format(
                "INSERT INTO %s (time, symbol, market, open, high, low, close, volume) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
                tableName
        );

        List<Object[]> batchArgs = klines.stream().map(kline -> new Object[]{
                LocalDate.parse(kline.date(), DATE_FORMATTER),
                symbol,
                market,
                kline.open(),
                kline.high(),
                kline.low(),
                kline.close(),
                kline.volume()
        }).toList();

        int[] updateCounts = jdbcTemplate.batchUpdate(sql, batchArgs);
        logger.info("批量保存 K 线数据完成: 表={}, symbol={}, market={}, 插入行数={}",
                tableName, symbol, market, updateCounts.length);
    }

    private String getTableNameByPeriod(String period) {
        return switch (period.toLowerCase()) {
            case "weekly" -> "kline_weekly";
            case "monthly" -> "kline_monthly";
            default -> "kline_daily";
        };
    }
}