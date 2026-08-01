import { Router, Request, Response, NextFunction } from 'express';
import { CapsuleService } from '../services/CapsuleService';
import { LinkService } from '../services/LinkService';
import { CreateCapsuleBody } from '../types';

export const capsuleRouter = Router();

// ─── POST /capsules ──────────────────────────────────────────────────────────
// Index a new capsule after on-chain creation.
capsuleRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as Partial<CreateCapsuleBody>;

    // Validate required fields
    const required: Array<keyof CreateCapsuleBody> = [
      'capsuleId',
      'creatorAddress',
      'recipientAddress',
      'unlockTimestamp',
      'xlmAmount',
      'usdcAmount',
    ];

    const missing = required.filter((key) => body[key] === undefined || body[key] === null || body[key] === '');
    if (missing.length > 0) {
      res.status(400).json({
        error: `Missing required fields: ${missing.join(', ')}`,
        code: 'MISSING_FIELDS',
      });
      return;
    }

    // txHash is optional but listed as required in CreateCapsuleBody; default to empty string if absent
    const fullBody: CreateCapsuleBody = {
      capsuleId: body.capsuleId as string,
      txHash: (body.txHash as string) ?? '',
      creatorAddress: body.creatorAddress as string,
      recipientAddress: body.recipientAddress as string,
      unlockTimestamp: body.unlockTimestamp as number,
      xlmAmount: body.xlmAmount as string,
      usdcAmount: body.usdcAmount as string,
      hasMessage: body.hasMessage === true,
    };

    const capsule = await CapsuleService.insert(fullBody);
    const shareableLink = LinkService.generate(capsule.capsule_id);

    res.status(201).json({ shareableLink, ...capsule });
  } catch (err: unknown) {
    const typedErr = err as Error & { code?: string };
    if (typedErr.code === 'DUPLICATE') {
      res.status(409).json({ error: 'Capsule already indexed', code: 'DUPLICATE' });
      return;
    }
    next(err);
  }
});

// ─── GET /capsules/:id ───────────────────────────────────────────────────────
// Get capsule metadata by Capsule_ID. Never includes message content.
capsuleRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const capsule = await CapsuleService.findById(req.params.id);
    if (!capsule) {
      res.status(404).json({ error: 'Capsule not found', code: 'NOT_FOUND' });
      return;
    }

    // Explicitly build the response to ensure message is never included
    const shareableLink = LinkService.generate(capsule.capsule_id);
    res.json({
      capsuleId: capsule.capsule_id,
      creatorAddress: capsule.creator_address,
      recipientAddress: capsule.recipient_address,
      unlockTimestamp: capsule.unlock_timestamp,
      xlmAmount: capsule.xlm_amount,
      usdcAmount: capsule.usdc_amount,
      hasMessage: capsule.has_message,
      status: capsule.status,
      txHash: capsule.tx_hash,
      createdAt: capsule.created_at,
      claimedAt: capsule.claimed_at,
      shareableLink,
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /capsules ────────────────────────────────────────────────────────────
// Requires ?recipient=<address> or ?creator=<address> query param.
capsuleRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { recipient, creator } = req.query as { recipient?: string; creator?: string };

    if (!recipient && !creator) {
      res.status(400).json({
        error: 'Query parameter "recipient" or "creator" is required',
        code: 'MISSING_QUERY_PARAM',
      });
      return;
    }

    let capsules;
    if (recipient) {
      capsules = await CapsuleService.findByRecipient(recipient);
    } else {
      capsules = await CapsuleService.findByCreator(creator as string);
    }

    const result = capsules.map((capsule) => ({
      capsuleId: capsule.capsule_id,
      creatorAddress: capsule.creator_address,
      recipientAddress: capsule.recipient_address,
      unlockTimestamp: capsule.unlock_timestamp,
      xlmAmount: capsule.xlm_amount,
      usdcAmount: capsule.usdc_amount,
      hasMessage: capsule.has_message,
      status: capsule.status,
      txHash: capsule.tx_hash,
      createdAt: capsule.created_at,
      claimedAt: capsule.claimed_at,
      shareableLink: LinkService.generate(capsule.capsule_id),
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /capsules/:id/claim ───────────────────────────────────────────────
// Update capsule status to claimed.
capsuleRouter.patch('/:id/claim', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const capsule = await CapsuleService.markClaimed(req.params.id);
    if (!capsule) {
      res.status(404).json({ error: 'Capsule not found', code: 'NOT_FOUND' });
      return;
    }

    const shareableLink = LinkService.generate(capsule.capsule_id);
    res.json({
      capsuleId: capsule.capsule_id,
      creatorAddress: capsule.creator_address,
      recipientAddress: capsule.recipient_address,
      unlockTimestamp: capsule.unlock_timestamp,
      xlmAmount: capsule.xlm_amount,
      usdcAmount: capsule.usdc_amount,
      hasMessage: capsule.has_message,
      status: capsule.status,
      txHash: capsule.tx_hash,
      createdAt: capsule.created_at,
      claimedAt: capsule.claimed_at,
      shareableLink,
    });
  } catch (err) {
    next(err);
  }
});
