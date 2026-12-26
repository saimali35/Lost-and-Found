import api from './axios.js';
import { itemApi, normalizeItem } from './itemApi.js';

// the pages say "declined", the backend says "rejected"
const STATUS_TO_API = { declined: 'rejected' };

function normalizeClaim(claim) {
  if (!claim) return claim;
  const claimedBy = claim.claimedBy && typeof claim.claimedBy === 'object' ? claim.claimedBy : null;
  const item = claim.item && typeof claim.item === 'object' ? normalizeItem(claim.item) : null;
  const id = claim.id || claim._id;

  return {
    ...claim,
    id,
    _id: claim._id || id,
    item: item || claim.item,
    itemId: claim.itemId || item?.id || claim.item,
    claimantId: claim.claimantId || claimedBy?._id || claim.claimedBy,
    claimantName: claim.claimantName || claimedBy?.name,
    claimantEmail: claim.claimantEmail || claimedBy?.email,
  };
}

const claimsFromResponse = (data) => (Array.isArray(data) ? data : data.claims || []).map(normalizeClaim);

// claims on one item: only the poster and admins may see them, everyone else gets an empty list
async function getByItem(itemId) {
  try {
    const { data } = await api.get(`/claims/item/${encodeURIComponent(itemId)}`);
    return claimsFromResponse(data);
  } catch (error) {
    if (error?.response?.status === 403) return [];
    throw error;
  }
}

// claims the logged-in user has made
async function getByUser() {
  const { data } = await api.get('/claims/my');
  return claimsFromResponse(data);
}

async function getIncomingForItems(itemIds) {
  if (!itemIds.length) return [];
  const lists = await Promise.all(itemIds.map(getByItem));
  return lists.flat().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

// claims other people made on the logged-in user's items (only found items can be claimed)
async function getIncomingForUser() {
  const mine = await itemApi.getByUser();
  return getIncomingForItems(mine.filter((item) => item.type === 'found').map((item) => item.id));
}

// payload: { itemId, proofMessage }
async function create({ itemId, proofMessage }) {
  const { data } = await api.post('/claims', { itemId, proofMessage });
  return normalizeClaim(data.claim || data);
}

// status: 'approved' | 'declined' (sent to the backend as 'rejected')
async function updateStatus(claimId, status) {
  const { data } = await api.patch(`/claims/${encodeURIComponent(claimId)}`, {
    status: STATUS_TO_API[status] || status,
  });
  return normalizeClaim(data.claim || data);
}

export const claimApi = { getByItem, getByUser, getIncomingForItems, getIncomingForUser, create, updateStatus };

export default claimApi;
