export type CapsuleStatus = 'locked' | 'claimable' | 'claimed';

export interface CapsuleRow {
  capsule_id: string;
  creator_address: string;
  recipient_address: string;
  unlock_timestamp: number;
  xlm_amount: string;
  usdc_amount: string;
  has_message: boolean;
  status: CapsuleStatus;
  tx_hash: string | null;
  created_at: string;
  claimed_at: string | null;
  shareable_link?: string;
}

export interface CreateCapsuleBody {
  capsuleId: string;
  txHash: string;
  creatorAddress: string;
  recipientAddress: string;
  unlockTimestamp: number;
  xlmAmount: string;
  usdcAmount: string;
  hasMessage: boolean;
}
