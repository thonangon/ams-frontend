import { http } from './http'

export const productsApi = {
  /** GET /products, /products/search?q=, or /products/category/:slug (paged + sortable) */
  list({ limit, skip, sortBy, order, q, category, signal }) {
    let url = '/products'
    if (q) url = '/products/search'
    else if (category) url = `/products/category/${encodeURIComponent(category)}`

    const params = { limit, skip }
    if (q) params.q = q
    if (sortBy) Object.assign(params, { sortBy, order })

    return http.get(url, { params, signal }).then((r) => r.data)
  },

  categories: () => http.get('/products/category-list').then((r) => r.data),

  get: (id, signal) => http.get(`/products/${id}`, { signal }).then((r) => r.data),

  create: (payload) => http.post('/products/add', payload).then((r) => r.data),

  update: (id, payload) => http.put(`/products/${id}`, payload).then((r) => r.data),

  remove: (id) => http.delete(`/products/${id}`).then((r) => r.data),
}
