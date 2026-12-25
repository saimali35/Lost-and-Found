import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    proofMessage: {
      type: String,
      required: [true, "Please give proof that this item is yours"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// one user can claim the same item only once
claimSchema.index({ item: 1, claimedBy: 1 }, { unique: true });

export default mongoose.model("Claim", claimSchema);