CREATE TABLE IF NOT EXISTS capsules (
    capsule_id        VARCHAR(64) PRIMARY KEY,
    creator_address   VARCHAR(56) NOT NULL,
    recipient_address VARCHAR(56) NOT NULL,
    unlock_timestamp  BIGINT NOT NULL,
    xlm_amount        NUMERIC(30, 7) NOT NULL DEFAULT 0,
    usdc_amount       NUMERIC(30, 7) NOT NULL DEFAULT 0,
    has_message       BOOLEAN NOT NULL DEFAULT FALSE,
    status            VARCHAR(16) NOT NULL DEFAULT 'locked',
    tx_hash           VARCHAR(64),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    claimed_at        TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_capsules_recipient ON capsules(recipient_address);
CREATE INDEX IF NOT EXISTS idx_capsules_creator   ON capsules(creator_address);
