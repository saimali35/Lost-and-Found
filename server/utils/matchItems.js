import Item from "../models/Item.js";
import { notifyUser } from "./sendEmail.js";

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;
const normalize = (text = "") => text.trim().toLowerCase();

export const findMatches = async (item, maxResults = 5) => {
  const oppositeType = item.type === "lost" ? "found" : "lost";

  const candidates = await Item.find({
    type: oppositeType,
    category: item.category,
    status: "open",
    postedBy: { $ne: item.postedBy },
  })
    .sort({ createdAt: -1 })
    .limit(100);

  return candidates
    .map((candidate) => {
      let score = 0;
      if (normalize(candidate.location) === normalize(item.location)) score += 2;
      if (Math.abs(new Date(candidate.date) - new Date(item.date)) <= THREE_DAYS) score += 1;
      return { candidate, score };
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((match) => match.candidate);
};

// email the owners of matching posts
export const notifyMatches = async (item) => {
  const matches = await findMatches(item);
  const link = `${process.env.CLIENT_URL || ""}/items/${item._id}`;

  const subject =
    item.type === "found"
      ? "Someone may have found your lost item"
      : "Someone may be looking for the item you found";

  for (const match of matches) {
    const text =
      `A new post may match your post "${match.title}".\n\n` +
      `New post: "${item.title}" (${item.type}) at ${item.location}\n` +
      `View it here: ${link}`;

    await notifyUser(match.postedBy, subject, text);
  }
};