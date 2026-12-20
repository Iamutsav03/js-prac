const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];

export function getStoredPageSize(storageKey, fallback = 5) {
    const saved = parseInt(localStorage.getItem(storageKey) || '', 10);
    return PAGE_SIZE_OPTIONS.includes(saved) ? saved : fallback;
}

export function setStoredPageSize(storageKey, size) {
    localStorage.setItem(storageKey, String(size));
}

export function renderPaginationBar(
    container,
    { currentPage, totalPages, totalItems, limit, onPageChange, onLimitChange }
) {
    if (!container) return;

    if (!totalItems) {
        container.hidden = true;
        container.replaceChildren();
        return;
    }

    container.hidden = false;
    container.replaceChildren();

    const sizeControl = document.createElement('label');
    sizeControl.className = 'pagination-size';
    sizeControl.textContent = 'Rows per page:';

    if (onLimitChange) {
        const select = document.createElement('select');
        select.className = 'pagination-select';
        select.setAttribute('aria-label', 'Rows per page');

        PAGE_SIZE_OPTIONS.forEach((optValue) => {
            const option = document.createElement('option');
            option.value = String(optValue);
            option.textContent = String(optValue);
            option.selected = optValue === limit;
            select.appendChild(option);
        });

        select.addEventListener('change', (e) => {
            onLimitChange(Number(e.target.value));
        });

        sizeControl.appendChild(select);
    }

    const info = document.createElement('span');
    info.className = 'pagination-info';
    info.textContent = `Page ${currentPage} of ${totalPages} (${totalItems} items)`;

    const actions = document.createElement('div');
    actions.className = 'pagination-actions';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'button button-quiet pagination-btn';
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener('click', () => onPageChange(currentPage - 1));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'button button-quiet pagination-btn';
    nextBtn.textContent = 'Next';
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener('click', () => onPageChange(currentPage + 1));

    actions.append(prevBtn, nextBtn);
    container.append(sizeControl, info, actions);
}
