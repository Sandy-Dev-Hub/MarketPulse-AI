-- Phase 0: Initial PostgreSQL + pgvector schema for MarketPulse AI

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS symbols (
    symbol TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    exchange TEXT NOT NULL,
    sector TEXT,
    currency TEXT NOT NULL DEFAULT 'USD',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ohlcv_bars (
    id BIGSERIAL PRIMARY KEY,
    symbol TEXT NOT NULL REFERENCES symbols(symbol) ON DELETE CASCADE,
    interval TEXT NOT NULL DEFAULT '1d',
    ts TIMESTAMPTZ NOT NULL,
    open DOUBLE PRECISION NOT NULL,
    high DOUBLE PRECISION NOT NULL,
    low DOUBLE PRECISION NOT NULL,
    close DOUBLE PRECISION NOT NULL,
    volume DOUBLE PRECISION NOT NULL DEFAULT 0,
    UNIQUE (symbol, interval, ts)
);

CREATE INDEX IF NOT EXISTS idx_ohlcv_bars_symbol_ts
    ON ohlcv_bars (symbol, ts DESC);

CREATE TABLE IF NOT EXISTS news (
    id BIGSERIAL PRIMARY KEY,
    external_id TEXT UNIQUE,
    symbol TEXT REFERENCES symbols(symbol) ON DELETE SET NULL,
    title TEXT NOT NULL,
    summary TEXT,
    source TEXT NOT NULL,
    url TEXT NOT NULL,
    published_at TIMESTAMPTZ NOT NULL,
    embedding vector(384),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_symbol_published
    ON news (symbol, published_at DESC);

CREATE TABLE IF NOT EXISTS sentiment (
    id BIGSERIAL PRIMARY KEY,
    news_id BIGINT NOT NULL REFERENCES news(id) ON DELETE CASCADE,
    label TEXT NOT NULL CHECK (label IN ('positive', 'neutral', 'negative')),
    prob_positive DOUBLE PRECISION NOT NULL,
    prob_neutral DOUBLE PRECISION NOT NULL,
    prob_negative DOUBLE PRECISION NOT NULL,
    score_0_100 DOUBLE PRECISION NOT NULL,
    model_name TEXT NOT NULL DEFAULT 'ProsusAI/finbert',
    computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (news_id)
);

CREATE TABLE IF NOT EXISTS anomalies (
    id BIGSERIAL PRIMARY KEY,
    symbol TEXT NOT NULL REFERENCES symbols(symbol) ON DELETE CASCADE,
    ts TIMESTAMPTZ NOT NULL,
    anomaly_type TEXT NOT NULL,
    score DOUBLE PRECISION NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anomalies_symbol_ts
    ON anomalies (symbol, ts DESC);

CREATE TABLE IF NOT EXISTS portfolios (
    id BIGSERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT 'Default Paper Portfolio',
    cash_balance DOUBLE PRECISION NOT NULL DEFAULT 1000000.0,
    currency TEXT NOT NULL DEFAULT 'INR',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS positions (
    id BIGSERIAL PRIMARY KEY,
    portfolio_id BIGINT NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    symbol TEXT NOT NULL REFERENCES symbols(symbol) ON DELETE CASCADE,
    quantity DOUBLE PRECISION NOT NULL,
    avg_price DOUBLE PRECISION NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (portfolio_id, symbol)
);

CREATE TABLE IF NOT EXISTS trades (
    id BIGSERIAL PRIMARY KEY,
    portfolio_id BIGINT NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    symbol TEXT NOT NULL REFERENCES symbols(symbol) ON DELETE CASCADE,
    side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
    order_type TEXT NOT NULL CHECK (order_type IN ('MARKET', 'LIMIT')),
    quantity DOUBLE PRECISION NOT NULL,
    price DOUBLE PRECISION NOT NULL,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
