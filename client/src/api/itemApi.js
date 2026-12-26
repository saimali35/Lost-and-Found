import api from './axios.js';

const PAGE_SIZE = 50; // the backend returns at most 50 items per request

// the UI says active/returned, the backend says open/resolved
const STATUS_TO_API = { active: 'open', returned: 'resolved' };

// converts a backend item into the shape the pages use
export function normalizeItem(item) {
  if (!item) return item;
  const postedBy = item.postedBy && typeof item.postedBy === 'object' ? item.postedBy : null;
  const id = item.id || item._id;
  const dateReported = item.dateReported || item.date || item.createdAt;

  return {
    ...item,
    id,
    _id: item._id || id,
    date: item.date || dateReported,
    dateReported,
    status: item.status === 'resolved' || item.status === 'returned' ? 'returned' : 'active',
    reporterId: item.reporterId || postedBy?._id || item.postedBy,
    reporterName: item.reporterName || postedBy?.name,
  };
}

const itemsFromResponse = (data) => (Array.isArray(data) ? data : data.items || []).map(normalizeItem);

// drops empty and "All" values and translates the status names
function cleanParams(params) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === 'All' || value === 'all') return;
    cleaned[key] = key === 'status' ? STATUS_TO_API[value] || value : value;
  });
  return cleaned;
}

async function getById(id) {
  const { data } = await api.get(`/items/${encodeURIComponent(id)}`);
  return normalizeItem(data.item || data);
}

export const itemApi = {
  // loads every page (all statuses unless params.status is set), so the pages can filter locally
  async getAll(params = {}) {
    const query = { status: 'all', limit: PAGE_SIZE, ...cleanParams(params) };
    const { data } = await api.get('/items', { params: query });
    const pages = Math.max(Number(data.pages) || 1, 1);
    const rest = await Promise.all(
      Array.from({ length: pages - 1 }, (_, index) =>
        api.get('/items', { params: { ...query, page: index + 2 } }),
      ),
    );
    return [...itemsFromResponse(data), ...rest.flatMap((res) => itemsFromResponse(res.data))];
  },

  getById,

  // the backend knows the user from the token, so no id is needed
  async getByUser() {
    const { data } = await api.get('/items/my');
    return itemsFromResponse(data);
  },

  // payload is the FormData built by ItemForm
  async create(payload) {
    const { data } = await api.post('/items', payload);
    return normalizeItem(data.item || data);
  },

  // updates is a FormData (edit form) or a plain object such as { status: 'returned' }
  async update(id, updates) {
    const isForm = typeof FormData !== 'undefined' && updates instanceof FormData;
    const body = !isForm && updates.status
      ? { ...updates, status: STATUS_TO_API[updates.status] || updates.status }
      : updates;
    await api.put(`/items/${encodeURIComponent(id)}`, body);
    // the PUT response has no poster name, so load the item again
    return getById(id);
  },

  async remove(id) {
    await api.delete(`/items/${encodeURIComponent(id)}`);
    return true;
  },
};

export default itemApi;
