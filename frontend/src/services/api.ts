import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Since basic auth is enabled but we permitAll() on /api/** we don't strictly need to attach
// credentials for /api unless we want to access secured endpoints. 
// For phase 1, /api/** is open.

export default api;
