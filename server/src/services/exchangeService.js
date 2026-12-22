import ExchangeRequest from '../models/ExchangeRequest.js';
import User from '../models/User.js';
import { REQUEST_TRANSITIONS } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

export async function createExchangeRequest(senderId, { recipientId, offeredSkillSlug, wantedSkillSlug, message, proposedMode }) {
  if (String(senderId) === String(recipientId)) {
    throw new AppError('You cannot send an exchange request to yourself.', 400, 'SELF_REQUEST_NOT_ALLOWED');
  }

  const [sender, recipient] = await Promise.all([
    User.findById(senderId),
    User.findById(recipientId),
  ]);

  if (!sender || sender.accountStatus !== 'active') {
    throw new AppError('Sender account not found or inactive.', 404, 'USER_NOT_FOUND');
  }
  if (!recipient || recipient.accountStatus !== 'active') {
    throw new AppError('Recipient user not found or unavailable.', 404, 'RECIPIENT_NOT_FOUND');
  }
  if (!recipient.discoverable) {
    throw new AppError('This user is not currently accepting discovery requests.', 403, 'USER_NOT_DISCOVERABLE');
  }

  const senderOffered = sender.skillsOffered.find((s) => s.canonicalSlug === offeredSkillSlug);
  if (!senderOffered) {
    throw new AppError('Selected offered skill was not found on your profile.', 400, 'INVALID_OFFERED_SKILL');
  }

  const recipientOffered = recipient.skillsOffered.find((s) => s.canonicalSlug === wantedSkillSlug);
  if (!recipientOffered) {
    throw new AppError('The partner does not list the requested skill in their offered skills.', 400, 'INVALID_WANTED_SKILL');
  }

  const existingPending = await ExchangeRequest.findOne({
    sender: sender._id,
    recipient: recipient._id,
    'offeredSkill.canonicalSlug': offeredSkillSlug,
    'wantedSkill.canonicalSlug': wantedSkillSlug,
    status: 'Pending',
  });

  if (existingPending) {
    throw new AppError('You already have a pending exchange request for these skills with this partner.', 409, 'DUPLICATE_REQUEST');
  }

  const request = await ExchangeRequest.create({
    sender: sender._id,
    recipient: recipient._id,
    offeredSkill: {
      skillName: senderOffered.skillName,
      canonicalSlug: senderOffered.canonicalSlug,
      category: senderOffered.category,
    },
    wantedSkill: {
      skillName: recipientOffered.skillName,
      canonicalSlug: recipientOffered.canonicalSlug,
      category: recipientOffered.category,
    },
    message,
    proposedMode,
  });

  return request.populate([
    { path: 'sender', select: 'fullName avatarUrl location timezone preferredMode reputation' },
    { path: 'recipient', select: 'fullName avatarUrl location timezone preferredMode reputation' },
  ]);
}

export async function listExchangeRequests(userId, { direction = 'all', status } = {}) {
  const query = {};
  if (direction === 'incoming') {
    query.recipient = userId;
  } else if (direction === 'outgoing') {
    query.sender = userId;
  } else {
    query.$or = [{ sender: userId }, { recipient: userId }];
  }

  if (status) {
    query.status = status;
  }

  return ExchangeRequest.find(query)
    .populate('sender', 'fullName avatarUrl location timezone preferredMode reputation')
    .populate('recipient', 'fullName avatarUrl location timezone preferredMode reputation')
    .sort({ createdAt: -1 });
}

export async function getExchangeRequestById(userId, requestId) {
  const request = await ExchangeRequest.findById(requestId)
    .populate('sender', 'fullName avatarUrl location timezone preferredMode reputation')
    .populate('recipient', 'fullName avatarUrl location timezone preferredMode reputation');

  if (!request) {
    throw new AppError('Exchange request not found.', 404, 'REQUEST_NOT_FOUND');
  }

  const isParticipant =
    String(request.sender._id) === String(userId) || String(request.recipient._id) === String(userId);
  if (!isParticipant) {
    throw new AppError('You are not authorized to view this exchange request.', 403, 'FORBIDDEN');
  }

  return request;
}

export async function updateExchangeRequestStatus(userId, requestId, nextStatus) {
  const request = await ExchangeRequest.findById(requestId);
  if (!request) {
    throw new AppError('Exchange request not found.', 404, 'REQUEST_NOT_FOUND');
  }

  const isSender = String(request.sender) === String(userId);
  const isRecipient = String(request.recipient) === String(userId);

  if (!isSender && !isRecipient) {
    throw new AppError('You are not authorized to update this exchange request.', 403, 'FORBIDDEN');
  }

  const allowedTransitions = REQUEST_TRANSITIONS[request.status] || [];
  if (!allowedTransitions.includes(nextStatus)) {
    throw new AppError(
      `Cannot transition request from ${request.status} to ${nextStatus}.`,
      400,
      'INVALID_STATE_TRANSITION'
    );
  }

  if ((nextStatus === 'Accepted' || nextStatus === 'Declined') && !isRecipient) {
    throw new AppError('Only the intended recipient can accept or decline this request.', 403, 'FORBIDDEN');
  }

  if (nextStatus === 'Cancelled' && !isSender) {
    throw new AppError('Only the sender can cancel a pending request.', 403, 'FORBIDDEN');
  }

  request.status = nextStatus;
  request.respondedAt = new Date();
  await request.save();

  return request.populate([
    { path: 'sender', select: 'fullName avatarUrl location timezone preferredMode reputation' },
    { path: 'recipient', select: 'fullName avatarUrl location timezone preferredMode reputation' },
  ]);
}
