const API_BASE_URL = 'http://localhost:3000';

const navIncomeBtn = document.querySelector('#navIncomeBtn');
const navExpensesBtn = document.querySelector('#navExpensesBtn');
const navReportBtn = document.querySelector('#navReportBtn');
const navLeaderboardBtn = document.querySelector('#navLeaderboardBtn');
const incomeView = document.querySelector('#incomeView');
const expensesView = document.querySelector('#expensesView');
const reportView = document.querySelector('#reportView');
const leaderboardView = document.querySelector('#leaderboardView');

const openAddIncomeBtn = document.querySelector('#openAddIncomeBtn');
const addIncomeForm = document.querySelector('#addIncomeForm');
const cancelIncomeBtn = document.querySelector('#cancelIncomeBtn');
const incomeList = document.querySelector('#incomeList');
const searchInput = document.querySelector('#searchInput');

const incomeAmountInput = document.querySelector('#incomeAmount');
const incomeDateInput = document.querySelector('#incomeDate');
const incomeSourceSelect = document.querySelector('#incomeSource');
const customIncomeSourceGroup = document.querySelector('#customIncomeSourceGroup');
const customIncomeSourceInput = document.querySelector('#customIncomeSource');
const incomeMessageInput = document.querySelector('#incomeMessage');

let allIncomes = [];

function setDefaultIncomeDate() {
    if (incomeDateInput && !incomeDateInput.value) {
        incomeDateInput.value = new Date().toISOString().split('T')[0];
    }
}

function toggleOtherSource() {
    const isOther = incomeSourceSelect.value === 'Other';
    customIncomeSourceGroup.hidden = !isOther;
    customIncomeSourceInput.required = isOther;
    if (!isOther) {
        customIncomeSourceInput.value = '';
    }
}

function formatDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function renderEmptyIncome(message) {
    incomeList.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'expenses-empty';
    empty.textContent = message;
    incomeList.appendChild(empty);
}

function renderIncomes(items) {
    const query = searchInput?.value.trim().toLowerCase() || '';
    const filtered = query
        ? items.filter((item) => {
            const text = `${item.source} ${item.message || ''} ${item.amount}`.toLowerCase();
            return text.includes(query);
        })
        : items;

    if (!filtered.length) {
        renderEmptyIncome(query ? 'No matching income found.' : 'No income added yet. Click "+ Add Income" to record one.');
        return;
    }

    incomeList.replaceChildren();

    filtered.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'expense-item';

        const main = document.createElement('div');
        main.className = 'expense-item-main';

        const topRow = document.createElement('div');
        topRow.className = 'expense-item-top';

        const sourceBadge = document.createElement('span');
        sourceBadge.className = 'expense-tag';
        sourceBadge.textContent = item.source || 'Salary';

        const dateEl = document.createElement('span');
        dateEl.className = 'expense-date';
        dateEl.textContent = formatDate(item.incomeDate);

        topRow.append(sourceBadge, dateEl);

        const noteEl = document.createElement('p');
        noteEl.className = 'expense-note';
        noteEl.textContent = item.message || 'No note added';

        main.append(topRow, noteEl);

        const side = document.createElement('div');
        side.className = 'expense-item-side';

        const amountEl = document.createElement('strong');
        amountEl.className = 'expense-amount';
        amountEl.textContent = `+₹${Number(item.amount).toFixed(2)}`;

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'button button-quiet expense-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => handleDeleteIncome(item.id));

        side.append(amountEl, deleteBtn);
        card.append(main, side);
        incomeList.appendChild(card);
    });
}

async function fetchIncomes() {
    const token = localStorage.getItem('token');
    if (!token) {
        allIncomes = [];
        renderEmptyIncome('Please log in to view and add your income.');
        return;
    }

    try {
        const response = await axios.get(`${API_BASE_URL}/income`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        allIncomes = Array.isArray(response.data?.Data) ? response.data.Data : [];
        renderIncomes(allIncomes);
    } catch (error) {
        renderEmptyIncome(error.response?.data?.Message || 'Could not load income.');
    }
}

async function handleDeleteIncome(id) {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        await axios.delete(`${API_BASE_URL}/income/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        allIncomes = allIncomes.filter((item) => item.id !== id);
        renderIncomes(allIncomes);
    } catch (error) {
        alert(error.response?.data?.Message || 'Error deleting income');
    }
}

navIncomeBtn?.addEventListener('click', () => {
    navIncomeBtn.classList.add('is-active');
    navExpensesBtn?.classList.remove('is-active');
    navReportBtn?.classList.remove('is-active');
    navLeaderboardBtn?.classList.remove('is-active');
    incomeView.hidden = false;
    if (expensesView) expensesView.hidden = true;
    if (reportView) reportView.hidden = true;
    if (leaderboardView) leaderboardView.hidden = true;
    fetchIncomes();
});

openAddIncomeBtn?.addEventListener('click', () => {
    if (!localStorage.getItem('token')) {
        alert('Please log in first to add income.');
        return;
    }
    setDefaultIncomeDate();
    addIncomeForm.hidden = false;
});

cancelIncomeBtn?.addEventListener('click', () => {
    addIncomeForm.reset();
    toggleOtherSource();
    addIncomeForm.hidden = true;
});

incomeSourceSelect?.addEventListener('change', toggleOtherSource);

addIncomeForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please log in first.');
        return;
    }

    const amount = Number(incomeAmountInput.value);
    if (!amount || amount < 1) {
        alert('Income amount must be at least 1.');
        return;
    }

    const customSource = customIncomeSourceInput.value.trim();
    const rawNote = incomeMessageInput.value.trim();

    const noteParts = [];
    if (incomeSourceSelect.value === 'Other' && customSource) {
        noteParts.push(`Source: ${customSource}`);
    }
    if (rawNote) {
        noteParts.push(rawNote);
    }

    const submitBtn = addIncomeForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
        await axios.post(
            `${API_BASE_URL}/income`,
            {
                amount,
                source: incomeSourceSelect.value,
                incomeDate: incomeDateInput.value,
                message: noteParts.join(' | ') || undefined
            },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        addIncomeForm.reset();
        toggleOtherSource();
        addIncomeForm.hidden = true;
        await fetchIncomes();
    } catch (error) {
        alert(error.response?.data?.Message || 'Error adding income');
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
});

searchInput?.addEventListener('input', () => {
    if (!incomeView.hidden) {
        renderIncomes(allIncomes);
    }
});

window.addEventListener('auth:login', () => {
    if (!incomeView.hidden) {
        fetchIncomes();
    }
});

window.addEventListener('auth:logout', () => {
    allIncomes = [];
    addIncomeForm.hidden = true;
    if (!incomeView.hidden) {
        renderEmptyIncome('Please log in to view and add your income.');
    }
});
