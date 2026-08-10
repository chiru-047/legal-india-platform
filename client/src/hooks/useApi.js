import { useState } from 'react';
// import api from '../services/api'; // removed unused import, useApi can take api function as argument

export const useApi = (apiFunc) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const request = async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunc(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'Unexpected error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { data, error, loading, request };
};
