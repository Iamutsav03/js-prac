import {
    renderPaginationBar,
    getStoredPageSize,
    setStoredPageSize
} from './pagination.js';

const API_BASE_URL = 'http://localhost:3000';
const EXPENSES_PAGE_SIZE_KEY = 'expensesPerPage';

const navExpensesBtn = document.querySelector('#navExpensesBtn');
const navIncomeBtn = document.querySelector('#navIncomeBtn');
const navReportBtn = document.querySelector('#navReportBtn');
const navLeaderboardBtn = document.querySelector('#navLeaderboardBtn');
const expensesView = document.querySelector('#expensesView');
const incomeView = document.querySelector('#incomeView');
const reportView = document.querySelector('#reportView');
const leaderboardView = document.querySelector('#leaderboardView');
const openAddExpenseBtn = document.querySelector('#openAddExpenseBtn');
const addExpenseForm = document.querySelector('#addExpenseForm');
const cancelExpenseBtn = document.querySelector('#cancelExpenseBtn');
const expensesList = document.querySelector('#expensesList');
const expensePagination = document.querySelector('#expensePagination');
const searchInput = document.querySelector('#searchInput');

const expenseAmountInput = document.querySelector('#expenseAmount');
const expenseDateInput = document.querySelector('#expenseDate');
const expenseTypeSelect = document.querySelector('#expenseType');
const customExpenseTypeGroup = document.querySelector('#customExpenseTypeGroup');
const customExpenseTypeInput = document.querySelector('#customExpenseType');
const paymentMethodSelect = document.querySelector('#paymentMethod');
const customPaymentMethodGroup = document.querySelector('#customPaymentMethodGroup');
const customPaymentMethodInput = document.querySelector('#customPaymentMethod');
const expenseMessageInput = document.querySelector('#expenseMessage');
const suggestCategoryBtn = document.querySelector('#suggestCategoryBtn');

let allExpenses = [];
let currentPage = 1;
let expensesPerPage = getStoredPageSize(EXPENSES_PAGE_SIZE_KEY, 5);

function setDefaultDate() {
    if (expenseDateInput && !expenseDateInput.value) {
        expenseDateInput.value = new Date().toISOString().split('T')[0];
    }
}

function toggleOtherField(selectEl, groupEl, inputEl) {
    const isOther = selectEl.value === 'Other';
    groupEl.hidden = !isOther;
    inputEl.required = isOther;
    if (!isOther) {
        inputEl.value = '';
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

function renderEmptyState(message) {
    expensesList.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'expenses-empty';
    empty.textContent = message;
    expensesList.appendChild(empty);
}

function renderExpenses(items) {
    const query = searchInput?.value.trim().toLowerCase() || '';
    const filtered = query
        ? items.filter((item) => {
            const text = `${item.expenseType} ${item.paymentMethod} ${item.message || ''} ${item.expense}`.toLowerCase();
            return text.includes(query);
        })
        : items;

    if (!filtered.length) {
        renderEmptyState(query ? 'No matching expenses found.' : 'No expenses added yet. Click "+ Add Expense" to create one.');
        return;
    }

    expensesList.replaceChildren();

    filtered.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'expense-item';

        const main = document.createElement('div');
        main.className = 'expense-item-main';

        const topRow = document.createElement('div');
        topRow.className = 'expense-item-top';

        const categoryBadge = document.createElement('span');
        categoryBadge.className = 'expense-tag';
        categoryBadge.textContent = item.expenseType || 'Other';

        const methodBadge = document.createElement('span');
        methodBadge.className = 'expense-tag expense-tag-muted';
        methodBadge.textContent = item.paymentMethod || 'Cash';

        const dateEl = document.createElement('span');
        dateEl.className = 'expense-date';
        dateEl.textContent = formatDate(item.expenseDate);

        topRow.append(categoryBadge, methodBadge, dateEl);

        const noteEl = document.createElement('p');
        noteEl.className = 'expense-note';
        noteEl.textContent = item.message || 'No note added';

        main.append(topRow, noteEl);

        const side = document.createElement('div');
        side.className = 'expense-item-side';

        const amountEl = document.createElement('strong');
        amountEl.className = 'expense-amount';
        amountEl.textContent = `₹${Number(item.expense).toFixed(2)}`;

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'button button-quiet expense-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => handleDeleteExpense(item.id));

        side.append(amountEl, deleteBtn);
        card.append(main, side);
        expensesList.appendChild(card);
    });
}

async function fetchExpenses() {
    const token = localStorage.getItem('token');
    if (!token) {
        allExpenses = [];
        renderEmptyState('Please log in to view and add your expenses.');
        renderPaginationBar(expensePagination, { currentPage: 1, totalPages: 1, totalItems: 0 });
        return;
    }

    try {
        const response = await axios.get(`${API_BASE_URL}/expense`, {
            params: { page: currentPage, limit: expensesPerPage },
            headers: { Authorization: `Bearer ${token}` }
        });

        const payload = response.data?.Data;
        allExpenses = Array.isArray(payload?.items) ? payload.items : [];
        const pagination = payload?.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            limit: expensesPerPage
        };

        renderExpenses(allExpenses);
        renderPaginationBar(expensePagination, {
            ...pagination,
            limit: expensesPerPage,
            onPageChange: (nextPage) => {
                currentPage = nextPage;
                fetchExpenses();
            },
            onLimitChange: (nextLimit) => {
                expensesPerPage = nextLimit;
                setStoredPageSize(EXPENSES_PAGE_SIZE_KEY, nextLimit);
                currentPage = 1;
                fetchExpenses();
            }
        });
    } catch (error) {
        const msg = error.response?.data?.Message || 'Could not load expenses.';
        renderEmptyState(msg);
        renderPaginationBar(expensePagination, { currentPage: 1, totalPages: 1, totalItems: 0 });
    }
}

async function handleDeleteExpense(id) {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        await axios.delete(`${API_BASE_URL}/expense/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (allExpenses.length === 1 && currentPage > 1) {
            currentPage -= 1;
        }
        await fetchExpenses();
    } catch (error) {
        alert(error.response?.data?.Message || 'Error deleting expense');
    }
}

navExpensesBtn?.addEventListener('click', () => {
    navExpensesBtn.classList.add('is-active');
    navIncomeBtn?.classList.remove('is-active');
    navReportBtn?.classList.remove('is-active');
    navLeaderboardBtn?.classList.remove('is-active');
    expensesView.hidden = false;
    if (incomeView) incomeView.hidden = true;
    if (reportView) reportView.hidden = true;
    if (leaderboardView) leaderboardView.hidden = true;
    fetchExpenses();
});

openAddExpenseBtn?.addEventListener('click', () => {
    if (!localStorage.getItem('token')) {
        alert('Please log in first to add an expense.');
        return;
    }
    setDefaultDate();
    addExpenseForm.hidden = false;
});

cancelExpenseBtn?.addEventListener('click', () => {
    addExpenseForm.reset();
    toggleOtherField(expenseTypeSelect, customExpenseTypeGroup, customExpenseTypeInput);
    toggleOtherField(paymentMethodSelect, customPaymentMethodGroup, customPaymentMethodInput);
    addExpenseForm.hidden = true;
});

expenseTypeSelect?.addEventListener('change', () => {
    toggleOtherField(expenseTypeSelect, customExpenseTypeGroup, customExpenseTypeInput);
});

paymentMethodSelect?.addEventListener('change', () => {
    toggleOtherField(paymentMethodSelect, customPaymentMethodGroup, customPaymentMethodInput);
});

suggestCategoryBtn?.addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please log in first.');
        return;
    }

    const text = expenseMessageInput.value.trim();
    if (!text) {
        alert('Enter a note/description first so AI can suggest a category.');
        return;
    }

    const originalText = suggestCategoryBtn.textContent;
    suggestCategoryBtn.disabled = true;
    suggestCategoryBtn.textContent = 'Suggesting...';

    try {
        const response = await axios.post(
            `${API_BASE_URL}/expense/suggest-category`,
            { text },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const suggestedCategory = response.data?.Data?.category;
        if (suggestedCategory) {
            expenseTypeSelect.value = suggestedCategory;
            toggleOtherField(expenseTypeSelect, customExpenseTypeGroup, customExpenseTypeInput);
        }
    } catch (error) {
        alert(error.response?.data?.Message || 'Could not suggest category');
    } finally {
        suggestCategoryBtn.disabled = false;
        suggestCategoryBtn.textContent = originalText;
    }
});

addExpenseForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please log in first.');
        return;
    }

    const amount = Number(expenseAmountInput.value);
    if (!amount || amount < 1) {
        alert('Expense amount must be at least 1.');
        return;
    }

    const customType = customExpenseTypeInput.value.trim();
    const customMethod = customPaymentMethodInput.value.trim();
    const rawNote = expenseMessageInput.value.trim();

    const noteParts = [];
    if (expenseTypeSelect.value === 'Other' && customType) {
        noteParts.push(`Category: ${customType}`);
    }
    if (paymentMethodSelect.value === 'Other' && customMethod) {
        noteParts.push(`Payment: ${customMethod}`);
    }
    if (rawNote) {
        noteParts.push(rawNote);
    }

    const submitBtn = addExpenseForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
        await axios.post(
            `${API_BASE_URL}/expense`,
            {
                expense: amount,
                expenseType: expenseTypeSelect.value,
                paymentMethod: paymentMethodSelect.value,
                expenseDate: expenseDateInput.value,
                message: noteParts.join(' | ') || undefined
            },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        addExpenseForm.reset();
        toggleOtherField(expenseTypeSelect, customExpenseTypeGroup, customExpenseTypeInput);
        toggleOtherField(paymentMethodSelect, customPaymentMethodGroup, customPaymentMethodInput);
        addExpenseForm.hidden = true;
        currentPage = 1;
        await fetchExpenses();
    } catch (error) {
        alert(error.response?.data?.Message || 'Error adding expense');
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
});

searchInput?.addEventListener('input', () => {
    if (!expensesView.hidden) {
        renderExpenses(allExpenses);
    }
});

window.addEventListener('auth:login', () => {
    if (!expensesView.hidden) {
        fetchExpenses();
    }
});

window.addEventListener('auth:logout', () => {
    allExpenses = [];
    currentPage = 1;
    addExpenseForm.hidden = true;
    renderPaginationBar(expensePagination, { currentPage: 1, totalPages: 1, totalItems: 0 });
    if (!expensesView.hidden) {
        renderEmptyState('Please log in to view and add your expenses.');
    }
});
