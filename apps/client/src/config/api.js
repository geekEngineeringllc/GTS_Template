export const API_URL = process.env.API_URL || 'http://localhost:3000/api/v1';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: (slug) => `/auth/register/${slug}`,
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me'
  },
  TENANTS: {
    LIST: '/platform/tenants',
    CREATE: '/platform/tenants',
    GET: (id) => `/platform/tenants/${id}`,
    UPDATE_STATUS: (id) => `/platform/tenants/${id}/status`,
    ANALYTICS: '/platform/tenants/analytics',
    ME: '/tenant/me',
    UPDATE_ME: '/tenant/me'
  },
  CATALOG: {
    CATEGORIES: '/catalog/categories',
    PRODUCTS: '/catalog/products',
    PRODUCT: (id) => `/catalog/products/${id}`
  },
  ORDERS: {
    LIST: '/orders',
    GET: (id) => `/orders/${id}`,
    UPDATE_STATUS: (id) => `/orders/${id}/status`,
    MY_ORDERS: '/orders/my/list',
    MY_ORDER: (id) => `/orders/my/${id}`
  },
  CART: {
    GET: '/cart',
    ADD: '/cart/items',
    UPDATE: (id) => `/cart/items/${id}`,
    REMOVE: (id) => `/cart/items/${id}`,
    CHECKOUT: '/cart/checkout'
  },
  PUBLIC: {
    SHOP: (slug) => `/public/${slug}`,
    CATEGORIES: (slug) => `/public/${slug}/categories`,
    PRODUCTS: (slug) => `/public/${slug}/products`,
    PRODUCT: (slug, productSlug) => `/public/${slug}/products/${productSlug}`
  },
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    UPDATE: (id) => `/users/${id}`
  },
  COUPONS: {
    LIST: '/coupons',
    CREATE: '/coupons',
    UPDATE: (id) => `/coupons/${id}`,
    DELETE: (id) => `/coupons/${id}`
  }
};
