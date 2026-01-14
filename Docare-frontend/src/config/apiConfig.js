
const ENV = {
  development: {
    API_URL: 'http://localhost:8000/api',
  },
  production: {
    API_URL: 'https://api.tudominio.com/api',
  },
};

const currentEnv = __DEV__ ? ENV.development : ENV.production;

export default {
  API_BASE_URL: currentEnv.API_URL,
  
  REQUEST_TIMEOUT: 10000, 
  
  AXIOS_CONFIG: {
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  },
};
