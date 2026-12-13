// api/dashboard.ts
import axios, { API_BASE } from './../../src/lib/config';


//Отримання даних дашбоард.
export async function getUserDashboard() {
    const response = await axios.get(`${API_BASE}/user/dashboard/`, {
        withCredentials: true,
    });
    return response.data;
}