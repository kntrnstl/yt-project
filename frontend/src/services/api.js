// services/api.js
// Single shared Axios instance.
//
// In local development, baseURL defaults to '/api' and Vite's dev proxy
// (vite.config.js) forwards requests to the backend on :5000.
//
// In production, the frontend (Vercel) and backend (Render) live on
// different domains, so there's no proxy — VITE_API_URL must be set in
// Vercel's environment variables to the full backend URL, e.g.
// https://your-backend.onrender.com/api

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

export default api;
