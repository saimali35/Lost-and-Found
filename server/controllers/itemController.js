import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import { notifyMatches } from "../utils/matchItems.js";

// POST /api/items
export const createItem = async (req, res) => {
  const { title, description, type, category, location, date, verificationQuestion } = req.body;

  if (!title || !description || !type || !category || !location || !date) {
    res.status(400);
    throw new Error("Please fill all required fields");
  }

  let imageUrl = "";
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer);
    imageUrl = result.secure_url;
  }

  const item = await Item.create({
    title,
    description,
    type,
    category,
    location,
    date,
    verificationQuestion,
    imageUrl,
    postedBy: req.user._id,
  });

  // email owners of matching posts (no await, so the response is not delayed)
  notifyMatches(item).catch((err) => console.error("Match notify failed:", err.message));

  res.status(201).json(item);
};

// GET /api/items?type=found&category=phone&search=black&status=open&page=1&limit=12
export const getItems = async (req, res) => {
  const { type, category, search, status = "open", page = 1, limit = 12 } = req.query;

  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (status !== "all") filter.status = status;
  if (search) filter.$text = { $search: search };

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 12, 1), 50);

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate("postedBy", "name"),
    Item.countDocuments(filter),
  ]);

  res.json({ items, page: pageNum, pages: Math.ceil(total / limitNum), total });
};

// GET /api/items/my
export const getMyItems = async (req, res) => {
  const items = await Item.find({ postedBy: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
};

// GET /api/items/:id
export const getItemById = async (req, res) => {
  const item = await Item.findById(req.params.id).populate("postedBy", "name");

  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  res.json(item);
};

// PUT /api/items/:id
export const updateItem = async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  const isOwner = item.postedBy.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You can only edit your own posts");
  }

  const fields = ["title", "description", "type", "category", "location", "date", "verificationQuestion"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  });

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer);
    item.imageUrl = result.secure_url;
  }

  const updated = await item.save();
  res.json(updated);
};

// DELETE /api/items/:id
export const deleteItem = async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error("Item not found");
  }

  const isOwner = item.postedBy.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You can only delete your own posts");
  }

  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();

  res.json({ message: "Item deleted" });
};