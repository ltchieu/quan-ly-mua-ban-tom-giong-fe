import { axiosPrivate } from '../api/axios';
import {
    ShrimpDetailResponse,
    ShrimpCreateResponse,
    ShrimpPageResponse,
} from '../model/ShrimpModel';


export const getShrimpsList = async (
    page: number = 0,
    size: number = 15,
    name?: string
): Promise<ShrimpPageResponse> => {
    try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (name) {
            params.append('shrimpName', name);
        }
        const response = await axiosPrivate.get(`/shrimps/paginated?${params.toString()}`);

        console.log(response.data.data);


        if (response.data && response.data.code === 1000) {
            return response.data.data;
        }
        throw new Error('Failed to fetch paginated shrimps');
    } catch (err: any) {
        console.error('getShrimpsList error:', err);
        throw err;
    }
};

// ── Real API: GET /shrimps/{id} ────────────────────────────────────────────
export const getShrimpDetail = async (id: number): Promise<ShrimpDetailResponse> => {
    try {
        const response = await axiosPrivate.get(`/shrimps/${id}`);
        if (response.data) {
            return response.data.data;
        }
        throw new Error('Failed to fetch shrimp detail');
    } catch (err: any) {
        console.error('getShrimpDetail error:', err);
        throw err;
    }
};

// ── Real API: POST /shrimps ────────────────────────────────────────────────

/**
 * Create a new shrimp type.
 * Integrates: POST /shrimps
 * Note: Backend expects raw string body (not JSON object).
 */
export const createShrimp = async (shrimpName: string): Promise<ShrimpCreateResponse> => {
    try {
        const response = await axiosPrivate.post('/shrimps', shrimpName, {
            headers: {
                'Content-Type': 'text/plain',
            },
        });
        if (response.data) {
            return response.data.data;
        }
        throw new Error('Failed to create shrimp');
    } catch (err: any) {
        console.error('createShrimp error:', err);
        throw err;
    }
};
