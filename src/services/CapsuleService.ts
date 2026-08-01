import { pool } from '../db/pool';
import { CapsuleRow, CapsuleStatus, CreateCapsuleBody } from '../types';

/** Derive the status field at query time from DB row data. */
function computeStatus(row: { status: string; unlock_timestamp: string | number }): CapsuleStatus {
  if (row.status === 'claimed') return 'claimed';
  const unlockTs = typeof row.unlock_timestamp === 'string'
    ? parseInt(row.unlock_timestamp, 10)
    : row.unlock_timestamp;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (unlockTs <= nowSeconds) return 'claimable';
  return 'locked';
}

/** Map a raw DB row to CapsuleRow with a computed status. */
function mapRow(row: Record<string, unknown>): CapsuleRow {
  return {
    capsule_id: row.capsule_id as string,
    creator_address: row.creator_address as string,
    recipient_address: row.recipient_address as string,
    unlock_timestamp: typeof row.unlock_timestamp === 'string'
      ? parseInt(row.unlock_timestamp as string, 10)
      : (row.unlock_timestamp as number),
    xlm_amount: row.xlm_amount as string,
    usdc_amount: row.usdc_amount as string,
    has_message: row.has_message as boolean,
    status: computeStatus(row as { status: string; unlock_timestamp: string | number }),
    tx_hash: (row.tx_hash as string | null) ?? null,
    created_at: row.created_at as string,
    claimed_at: (row.claimed_at as string | null) ?? null,
  };
}

export class CapsuleService {
  /**
   * Insert a new capsule row.
   * Throws an error with code 'DUPLICATE' on unique constraint violation (pg error 23505).
   */
  static async insert(body: CreateCapsuleBody): Promise<CapsuleRow> {
    const {
      capsuleId,
      txHash,
      creatorAddress,
      recipientAddress,
      unlockTimestamp,
      xlmAmount,
      usdcAmount,
      hasMessage,
    } = body;

    try {
      const result = await pool.query(
        `INSERT INTO capsules
           (capsule_id, tx_hash, creator_address, recipient_address,
            unlock_timestamp, xlm_amount, usdc_amount, has_message, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'locked')
         RETURNING *`,
        [capsuleId, txHash, creatorAddress, recipientAddress,
         unlockTimestamp, xlmAmount, usdcAmount, hasMessage],
      );
      return mapRow(result.rows[0]);
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        const dupError = new Error('Capsule already indexed') as Error & { code: string };
        dupError.code = 'DUPLICATE';
        throw dupError;
      }
      throw err;
    }
  }

  /** Return a capsule by primary key, or null if not found. */
  static async findById(capsuleId: string): Promise<CapsuleRow | null> {
    const result = await pool.query(
      'SELECT * FROM capsules WHERE capsule_id = $1',
      [capsuleId],
    );
    if (result.rows.length === 0) return null;
    return mapRow(result.rows[0]);
  }

  /** Return all capsules for a given recipient address. */
  static async findByRecipient(address: string): Promise<CapsuleRow[]> {
    const result = await pool.query(
      'SELECT * FROM capsules WHERE recipient_address = $1 ORDER BY created_at DESC',
      [address],
    );
    return result.rows.map(mapRow);
  }

  /** Return all capsules for a given creator address. */
  static async findByCreator(address: string): Promise<CapsuleRow[]> {
    const result = await pool.query(
      'SELECT * FROM capsules WHERE creator_address = $1 ORDER BY created_at DESC',
      [address],
    );
    return result.rows.map(mapRow);
  }

  /**
   * Mark a capsule as claimed.
   * Returns the updated row, or null if the capsule was not found.
   */
  static async markClaimed(capsuleId: string): Promise<CapsuleRow | null> {
    const result = await pool.query(
      `UPDATE capsules
          SET status = 'claimed', claimed_at = NOW()
        WHERE capsule_id = $1
        RETURNING *`,
      [capsuleId],
    );
    if (result.rows.length === 0) return null;
    return mapRow(result.rows[0]);
  }
}
