const API_BASE_URL = 'http://localhost:3000';

const navLeaderboardBtn = document.querySelector('#navLeaderboardBtn');
const navExpensesBtn = document.querySelector('#navExpensesBtn');
const navIncomeBtn = document.querySelector('#navIncomeBtn');
const navReportBtn = document.querySelector('#navReportBtn');
const leaderboardView = document.querySelector('#leaderboardView');
const expensesView = document.querySelector('#expensesView');
const incomeView = document.querySelector('#incomeView');
const reportView = document.querySelector('#reportView');
const leaderboardLocked = document.querySelector('#leaderboardLocked');
const leaderboardCard = document.querySelector('#leaderboardCard');
const leaderboardList = document.querySelector('#leaderboardList');
const periodTabs = leaderboardView?.querySelectorAll('.period-tab') || [];
const searchInput = document.querySelector('#searchInput');

let currentPeriod = 'day';
let leaderboardRows = [];

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        return null;
    }
}

function showLockedState() {
    leaderboardLocked.hidden = false;
    leaderboardCard.hidden = true;
    leaderboardList.replaceChildren();
}

function renderEmptyLeaderboard(message) {
    leaderboardList.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'expenses-empty';
    empty.style.margin = '16px';
    empty.textContent = message;
    leaderboardList.appendChild(empty);
}

function renderLeaderboard(rows) {
    const query = searchInput?.value.trim().toLowerCase() || '';
    const filtered = query
        ? rows.filter((row) => (row.name || '').toLowerCase().includes(query))
        : rows;

    if (!filtered.length) {
        renderEmptyLeaderboard(query ? 'No matching users found.' : 'No expenses recorded for this period yet.');
        return;
    }

    leaderboardList.replaceChildren();

    filtered.forEach((row) => {
        const item = document.createElement('div');
        item.className = 'leaderboard-row';

        const rank = document.createElement('span');
        rank.className = 'leaderboard-rank';
        if (row.rank <= 3) {
            rank.classList.add(`top-${row.rank}`);
        }
        rank.textContent = String(row.rank);

        const name = document.createElement('span');
        name.className = 'leaderboard-name';
        name.textContent = row.name || 'Unknown';

        const amount = document.createElement('strong');
        amount.className = 'leaderboard-amount';
        amount.textContent = `₹${Number(row.totalExpense || 0).toFixed(2)}`;

        item.append(rank, name, amount);
        leaderboardList.appendChild(item);
    });
}

async function loadLeaderboard() {
    const token = localStorage.getItem('token');
    const user = getStoredUser();

    if (!token || !user?.isPremium) {
        leaderboardRows = [];
        showLockedState();
        return;
    }

    leaderboardLocked.hidden = true;
    leaderboardCard.hidden = false;

    try {
        const response = await axios.get(`${API_BASE_URL}/premium/leaderboard`, {
            params: { period: currentPeriod },
            headers: { Authorization: `Bearer ${token}` }
        });

        leaderboardRows = Array.isArray(response.data?.Data) ? response.data.Data : [];
        renderLeaderboard(leaderboardRows);
    } catch (error) {
        if (error.response?.status === 403) {
            showLockedState();
            return;
        }
        renderEmptyLeaderboard(error.response?.data?.Message || 'Could not load leaderboard.');
    }
}

function setActiveLeaderboardTab(period) {
    currentPeriod = period;
    periodTabs.forEach((btn) => {
        const isActive = btn.dataset.period === period;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
}

navLeaderboardBtn?.addEventListener('click', () => {
    navLeaderboardBtn.classList.add('is-active');
    navExpensesBtn?.classList.remove('is-active');
    navIncomeBtn?.classList.remove('is-active');
    navReportBtn?.classList.remove('is-active');
    leaderboardView.hidden = false;
    if (expensesView) expensesView.hidden = true;
    if (incomeView) incomeView.hidden = true;
    if (reportView) reportView.hidden = true;
    setActiveLeaderboardTab('day');
    loadLeaderboard();
});

periodTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        setActiveLeaderboardTab(tab.dataset.period || 'day');
        loadLeaderboard();
    });
});

searchInput?.addEventListener('input', () => {
    if (!leaderboardView.hidden && !leaderboardCard.hidden) {
        renderLeaderboard(leaderboardRows);
    }
});

window.addEventListener('auth:login', () => {
    if (!leaderboardView.hidden) {
        loadLeaderboard();
    }
});

window.addEventListener('auth:logout', () => {
    leaderboardRows = [];
    if (!leaderboardView.hidden) {
        showLockedState();
    }
});
