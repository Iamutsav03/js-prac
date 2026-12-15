
const sendResponse = require('../utils/sendResponse');

const NEWS_CATEGORIES = ['breaking', 'breaches', 'vulns', 'outages', 'gov', 'intel'];

const fetchOrbit = async (endpoint) => {
    const baseURL = process.env.ORBIT_API_BASE_URL;

    if (!baseURL) {
        throw new Error('ORBIT API URL is missing');
    }

    const response = await fetch(baseURL + endpoint);

    if (!response.ok) {
        throw new Error('Failed to fetch data from ORBIT');
    }

    return await response.json();
};

const getAllNews = async (req, res) => {
    try {
        const cat = req.query.cat;
        const limit = Number(req.query.limit) || 50;

        if (cat && !NEWS_CATEGORIES.includes(cat)) {
            return sendResponse(res, 'Invalid category', 400);
        }

        if (limit < 1 || limit > 100 || !Number.isInteger(limit)) {
            return sendResponse(res, 'Limit must be between 1 and 100', 400);
        }

        let endpoint = `/news?limit=${limit}`;

        if (cat) {
            endpoint += `&cat=${cat}`;
        }

        const data = await fetchOrbit(endpoint);

        return sendResponse(res, 'News fetched successfully', 200, data);

    } catch (error) {
        console.log(error);
        return sendResponse(res, 'Unable to fetch news', 502);
    }
};


const getLatestBreaches = async (req, res) => {
    try {
        const data = await fetchOrbit('/breaches');

        return sendResponse(res, 'Breaches fetched successfully', 200, data);

    } catch (error) {
        console.log(error);
        return sendResponse(res, 'Unable to fetch breaches', 502);
    }
};

const getSingleNews = async (req, res) => {
    try {
        const id = req.params.id;

        if (!id) {
            return sendResponse(res, 'News ID is required', 400);
        }

        const response = await fetchOrbit('/news?limit=200');

        const news = Array.isArray(response.data) ? response.data : [];

        const newsItem = news.find(item => String(item.id) === String(id));

        if (!newsItem) {
            return sendResponse(res, 'News not found', 404);
        }

        return sendResponse(res, 'News fetched successfully', 200, newsItem);

    } catch (error) {
        console.log(error);
        return sendResponse(res, 'Unable to fetch news', 502);
    }
};


module.exports = {
    getAllNews,
    getLatestBreaches,
    getSingleNews
};
