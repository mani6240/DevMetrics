import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const useResume = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const uploadResume = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/users/resume`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

      const data = await response.json();
      return data.data;
    } catch (err) {
      const message = err.message || 'Failed to upload resume';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const getResume = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/users/resume`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch resume');
      }

      const data = await response.json();
      return data.data?.resume;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteResume = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/users/resume`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete resume');
      }

      return true;
    } catch (err) {
      const message = err.message || 'Failed to delete resume';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const evaluateWithJobDescription = async (jobDescription) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/users/resume/evaluate-job-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobDescription }),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Evaluation failed');
      }

      const data = await response.json();
      return data.data?.atsEvaluation;
    } catch (err) {
      const message = err.message || 'Failed to evaluate resume';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    uploadResume,
    getResume,
    deleteResume,
    evaluateWithJobDescription,
    loading,
    error,
    setError,
  };
};

export default useResume;
