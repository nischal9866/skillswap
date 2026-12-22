import { asyncHandler } from '../utils/asyncHandler.js';
import * as exchangeService from '../services/exchangeService.js';

export const createExchangeRequest = asyncHandler(async (req, res) => {
  const exchangeRequest = await exchangeService.createExchangeRequest(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Exchange request sent successfully.',
    data: { exchangeRequest },
  });
});

export const listExchangeRequests = asyncHandler(async (req, res) => {
  const exchangeRequests = await exchangeService.listExchangeRequests(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: { exchangeRequests },
  });
});

export const getExchangeRequest = asyncHandler(async (req, res) => {
  const exchangeRequest = await exchangeService.getExchangeRequestById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    data: { exchangeRequest },
  });
});

export const updateExchangeRequest = asyncHandler(async (req, res) => {
  const exchangeRequest = await exchangeService.updateExchangeRequestStatus(
    req.user._id,
    req.params.id,
    req.body.status
  );
  res.status(200).json({
    success: true,
    message: `Exchange request ${req.body.status.toLowerCase()}.`,
    data: { exchangeRequest },
  });
});
