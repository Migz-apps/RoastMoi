import api from '.../api/axiosConfig.js';

const API_URL = 'http://localhost:5000'; // Your Python server address

export const uploadForRoast = async (formData) => {
    return await axios.post(`${API_URL}/roast`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

export const fetchFeed = async () => {
    const response = await axios.get(`${API_URL}/posts`);
    return response.data;
};