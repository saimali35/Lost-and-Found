import Claim from "../models/Claim.js";
import Item from "../models/Item.js";
import { notifyUser } from "../utils/sendEmail.js";

// POST /api/claims   body: { itemId, proofMessage }
export const createClaim = async (req, res) => {
  const { itemId, proofMessage } = req.body;

  if (!itemId || !proofMessage) {
    res.status(400);
    throw new Error("Item and proof message are required");
  }

  const item = await Item.findById(itemId);
  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  if (item.type !== "found") {
    res.status(400);
    throw new Error("Only found items can be claimed");
  }

  if (item.status !== "open") {
    res.status(400);
    throw new Error("This item is already resolved");
  }

  if (item.postedBy.equals(req.user._id)) {
    res.status(400);
    throw new Error("You cannot claim your own post");
  }

  const alreadyClaimed = await Claim.findOne({
    item: itemId,
    claimedBy: req.user._id,
  });
  if (alreadyClaimed) {
    res.status(400);
    throw new Error("You have already claimed this item");
  }

  const claim = await Claim.create({
    item: itemId,
    claimedBy: req.user._id,
    proofMessage,
  });

  // email the poster (no await, so the response is not delayed)
  notifyUser(
    item.postedBy,
    "New claim on your post",
    `${req.user.name} has claimed "${item.title}". Log in to review their proof.`
  ).catch((err) => console.error(err.message));

  res.status(201).json(claim);
};

// GET /api/claims/my
export const getMyClaims = async (req, res) => {
  const claims = await Claim.find({ claimedBy: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: "item",
      select: "title type status imageUrl postedBy",
      populate: { path: "postedBy", select: "name email phone" },
    });

  // share the poster's contact details only after the claim is approved
  const result = claims.map((claim) => {
    const obj = claim.toObject();
    if (claim.status !== "approved" && obj.item?.postedBy) {
      obj.item.postedBy = { name: obj.item.postedBy.name };
    }
    return obj;
  });

  res.json(result);
};

// GET /api/claims/item/:itemId   (only the poster or an admin)
export const getClaimsForItem = async (req, res) => {
  const item = await Item.findById(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  const isOwner = item.postedBy.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Only the poster can see claims on this item");
  }

  const claims = await Claim.find({ item: item._id })
    .sort({ createdAt: -1 })
    .populate("claimedBy", "name email phone");

  res.json(claims);
};

// PATCH /api/claims/:id   body: { status: "approved" | "rejected" }
export const updateClaimStatus = async (req, res) => {
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    res.status(400);
    throw new Error("Status must be approved or rejected");
  }

  const claim = await Claim.findById(req.params.id).populate("item");
  if (!claim) {
    res.status(404);
    throw new Error("Claim not found");
  }

  const item = claim.item;
  const isOwner = item.postedBy.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Only the poster can review claims");
  }

  if (claim.status !== "pending") {
    res.status(400);
    throw new Error("This claim has already been reviewed");
  }

  claim.status = status;
  await claim.save();

  // email the person who made the claim
  notifyUser(
    claim.claimedBy,
    `Your claim was ${status}`,
    status === "approved"
      ? `Your claim on "${item.title}" was approved. Log in and open My Claims to see contact details.`
      : `Your claim on "${item.title}" was rejected by the poster.`
  ).catch((err) => console.error(err.message));

  if (status === "approved") {
    item.status = "resolved";
    await item.save();

    // reject every other pending claim on this item
    await Claim.updateMany(
      { item: item._id, _id: { $ne: claim._id }, status: "pending" },
      { status: "rejected" }
    );
  }

  res.json(claim);
};