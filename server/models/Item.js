import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["lost", "found"],
      required: true,
    },
    category: {
      type: String,
      enum: ["id-card", "phone", "wallet", "books", "bottle", "keys", "bag", "other"],
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    verificationQuestion: {
      type: String, // for "found" items: a question only the real owner can answer
      trim: true,
    },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// faster filtering and searching
itemSchema.index({ type: 1, category: 1, status: 1 });
itemSchema.index({ title: "text", description: "text" });

export default mongoose.model("Item", itemSchema);