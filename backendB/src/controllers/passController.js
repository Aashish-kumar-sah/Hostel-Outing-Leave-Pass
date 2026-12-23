import { AppError } from "../utils/AppError.js";
import {
  validatePassInput,
  validatePassReview,
  validatePassAttachments,
} from "../utils/passValidator.js";
import {
  createPass,
  appendPassAttachments,
  deletePass,
  deletePendingPass,
  findPassById,
  findPasses,
  reviewPendingPass,
  updatePendingPass,
} from "../models/passModel.js";

export async function getPasses(req, res) {
  res.json({ passes: await findPasses(req.user) });
}

export async function getPass(req, res) {
  const pass = await findPassById(req.params.id);
  if (!pass || (req.user.role === "student" && pass.user_id !== req.user.id)) {
    throw new AppError("Pass not found", 404);
  }
  res.json({ pass });
}

export async function createPassRequest(req, res) {
  const error = validatePassInput(req.body);
  if (error) throw new AppError(error, 400);
  const attachmentError = validatePassAttachments(req.body.attachments);
  if (attachmentError) throw new AppError(attachmentError, 400);

  const pass = await createPass(req.user.id, {
    passType: req.body.passType,
    destination: req.body.destination.trim(),
    reason: req.body.reason.trim(),
    departureAt: req.body.departureAt,
    expectedReturnAt: req.body.expectedReturnAt,
    attachments: req.body.attachments || [],
  });
  res.status(201).json({ pass });
}

export async function updatePassRequest(req, res) {
  const error = validatePassInput(req.body);
  if (error) throw new AppError(error, 400);
  const attachmentError = validatePassAttachments(req.body.attachments);
  if (attachmentError) throw new AppError(attachmentError, 400);

  const currentPass = await findPassById(req.params.id);
  if (!currentPass || currentPass.user_id !== req.user.id) {
    throw new AppError("Pass not found", 404);
  }
  if (currentPass.status !== "pending") {
    throw new AppError("Only pending passes can be edited", 409);
  }

  const pass = await updatePendingPass(req.params.id, req.user.id, {
    passType: req.body.passType,
    destination: req.body.destination.trim(),
    reason: req.body.reason.trim(),
    departureAt: req.body.departureAt,
    expectedReturnAt: req.body.expectedReturnAt,
    attachments: req.body.attachments || currentPass.attachments || [],
  });
  if (!pass) throw new AppError("Pass can no longer be edited", 409);
  res.json({ pass });
}

export async function attachPassFiles(req, res) {
  const attachments = req.body?.attachments;
  const error = validatePassAttachments(attachments);
  if (error) throw new AppError(error, 400);
  if (!attachments?.length) throw new AppError("Choose at least one file to upload", 400);
  const currentPass = await findPassById(req.params.id);
  if (!currentPass) throw new AppError("Pass not found", 404);
  if (req.user.role === "student" && currentPass.user_id !== req.user.id) {
    throw new AppError("Pass not found", 404);
  }
  if (req.user.role === "student" && currentPass.status !== "pending") {
    throw new AppError("Files can only be added to pending requests", 409);
  }
  const pass = await appendPassAttachments(req.params.id, attachments);
  if (!pass) throw new AppError("A pass can have up to 3 attachments", 409);
  res.status(201).json({ pass });
}

export async function deletePassRequest(req, res) {
  if (req.user.role === "admin") {
    const deleted = await deletePass(req.params.id);
    if (!deleted) throw new AppError("Pass not found", 404);
  } else {
    const currentPass = await findPassById(req.params.id);
    if (!currentPass || currentPass.user_id !== req.user.id) {
      throw new AppError("Pass not found", 404);
    }
    if (currentPass.status !== "pending") {
      throw new AppError("Only pending passes can be deleted", 409);
    }
    const deleted = await deletePendingPass(req.params.id, req.user.id);
    if (!deleted) throw new AppError("Pass can no longer be deleted", 409);
  }
  res.json({ message: "Pass deleted successfully" });
}

export async function reviewPassRequest(req, res) {
  const error = validatePassReview(req.body);
  if (error) throw new AppError(error, 400);

  const pass = await reviewPendingPass(
    req.params.id,
    req.user.id,
    req.body.status,
  );
  if (!pass) {
    const existing = await findPassById(req.params.id);
    if (!existing) throw new AppError("Pass not found", 404);
    throw new AppError("Only pending passes can be reviewed", 409);
  }
  res.json({ pass });
}
