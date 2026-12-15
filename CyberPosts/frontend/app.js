const API_URL = 'http://localhost:3000';

// 1. APP STATE
let token = localStorage.getItem('token') || '';
let user = JSON.parse(localStorage.getItem('user') || 'null');
let newsCategory = '';
let isRegister = false;
let commentTarget = null; // { type: 'article' | 'news', id: string | number }

// 2. SIMPLE HELPERS
async function api(path, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers.Authorization = 'Bearer ' + token;
    }

    const options = { method, headers };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const res = await fetch(API_URL + path, options);
    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message || 'Something went wrong');
    }

    return json;
}

function showMessage(text, type = 'success') {
    const banner = document.getElementById('status-banner');
    banner.textContent = text;
    banner.className = 'status-banner ' + type;
    setTimeout(() => banner.classList.add('hidden'), 4000);
}

function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function isHttpUrl(url) {
    return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));
}

// 3. AUTH UI & NAVIGATION
function updateAuthUI() {
    const loggedIn = Boolean(token && user);

    document.getElementById('user-greeting').textContent = loggedIn ? 'Hi, ' + user.name : '';
    document.getElementById('user-greeting').classList.toggle('hidden', !loggedIn);
    document.getElementById('open-auth-btn').classList.toggle('hidden', loggedIn);
    document.getElementById('logout-btn').classList.toggle('hidden', !loggedIn);
    document.getElementById('nav-profile-btn').classList.toggle('hidden', !loggedIn);
    document.getElementById('toggle-article-form-btn').classList.toggle('hidden', !loggedIn);
}

function showSection(name) {
    document.querySelectorAll('.page-section').forEach((sec) => sec.classList.add('hidden'));
    document.getElementById('section-' + name).classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.section === name);
    });

    if (name === 'news') loadNews();
    if (name === 'breaches') loadBreaches();
    if (name === 'articles') loadArticles();
    if (name === 'profile') loadProfile();
}

// 4. NEWS
async function loadNews() {
    const list = document.getElementById('news-list');
    list.innerHTML = '';
    list.appendChild(makeEl('p', 'muted-text', 'Loading news...'));

    try {
        let path = '/news?limit=30';
        if (newsCategory) {
            path += '&cat=' + newsCategory;
        }

        const res = await api(path);
        const items = res.data.data || res.data || [];
        list.innerHTML = '';

        if (items.length === 0) {
            list.appendChild(makeEl('p', 'muted-text', 'No news found.'));
            return;
        }

        for (const item of items) {
            const card = makeEl('article', 'card');
            const body = makeEl('div');

            if (item.category) body.appendChild(makeEl('span', 'badge', item.category));
            body.appendChild(makeEl('h3', '', item.title || 'Untitled'));
            body.appendChild(makeEl('p', 'card-meta', item.source || 'Unknown source'));

            const actions = makeEl('div', 'card-actions');
            if (isHttpUrl(item.url)) {
                const link = makeEl('a', 'card-link', 'Read Source');
                link.href = item.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                actions.appendChild(link);
            }

            const commentBtn = makeEl('button', 'btn btn-secondary btn-sm', 'Comments');
            commentBtn.onclick = () => openComments('news', item.id, item.title || 'News');
            actions.appendChild(commentBtn);

            card.append(body, actions);
            list.appendChild(card);
        }
    } catch (error) {
        list.innerHTML = '';
        list.appendChild(makeEl('p', 'muted-text', 'Could not load news: ' + error.message));
    }
}

// 5. BREACHES
async function loadBreaches() {
    const box = document.getElementById('breaches-container');
    box.innerHTML = '';
    box.appendChild(makeEl('p', 'muted-text', 'Loading breach summary...'));

    try {
        const res = await api('/news/breaches');
        const info = res.data.data || res.data || {};
        box.innerHTML = '';

        box.appendChild(makeEl('p', 'card-meta', 'Updated: ' + (res.data.generatedAt || 'Just now')));

        const stats = makeEl('div', 'breach-stats');

        const box1 = makeEl('div', 'stat-box');
        box1.appendChild(makeEl('div', 'stat-number', String(info.breaches ?? 'N/A')));
        box1.appendChild(makeEl('div', 'muted-text', 'Tracked Breaches'));

        const box2 = makeEl('div', 'stat-box');
        const accounts = info.accounts ? Number(info.accounts).toLocaleString() : 'N/A';
        box2.appendChild(makeEl('div', 'stat-number', accounts));
        box2.appendChild(makeEl('div', 'muted-text', 'Affected Accounts'));

        stats.append(box1, box2);
        box.appendChild(stats);
    } catch (error) {
        box.innerHTML = '';
        box.appendChild(makeEl('p', 'muted-text', 'Could not load breaches: ' + error.message));
    }
}

// 6. ARTICLES
async function loadArticles() {
    const list = document.getElementById('articles-list');
    list.innerHTML = '';
    list.appendChild(makeEl('p', 'muted-text', 'Loading articles...'));

    try {
        const res = await api('/articles');
        const articles = res.data || [];
        list.innerHTML = '';

        if (articles.length === 0) {
            list.appendChild(makeEl('p', 'muted-text', 'No articles yet. Log in and write one!'));
            return;
        }

        for (const article of articles) {
            const card = makeEl('article', 'card');
            const body = makeEl('div');

            if (isHttpUrl(article.articleImage)) {
                const img = makeEl('img', 'card-img');
                img.src = article.articleImage;
                img.alt = article.title;
                body.appendChild(img);
            }

            const authorName = article.author ? article.author.name : 'Anonymous';
            const date = new Date(article.createdAt).toLocaleDateString();

            body.appendChild(makeEl('h3', '', article.title));
            body.appendChild(makeEl('p', 'card-meta', 'By ' + authorName + ' · ' + date));
            body.appendChild(makeEl('p', '', article.content));

            const actions = makeEl('div', 'card-actions');
            const commentBtn = makeEl('button', 'btn btn-secondary btn-sm', 'Comments');
            commentBtn.onclick = () => openComments('article', article.id, article.title);
            actions.appendChild(commentBtn);

            if (user && user.id === article.authorId) {
                const editBtn = makeEl('button', 'btn btn-secondary btn-sm', 'Edit');
                editBtn.onclick = () => startEditArticle(article);

                const deleteBtn = makeEl('button', 'btn btn-danger btn-sm', 'Delete');
                deleteBtn.onclick = () => deleteArticle(article.id);

                actions.append(editBtn, deleteBtn);
            }

            card.append(body, actions);
            list.appendChild(card);
        }
    } catch (error) {
        list.innerHTML = '';
        list.appendChild(makeEl('p', 'muted-text', 'Could not load articles: ' + error.message));
    }
}

function startEditArticle(article) {
    document.getElementById('article-edit-id').value = article.id;
    document.getElementById('article-title').value = article.title;
    document.getElementById('article-image').value = article.articleImage || '';
    document.getElementById('article-content').value = article.content;
    document.getElementById('article-form-title').textContent = 'Edit Article';
    document.getElementById('article-submit-btn').textContent = 'Save Changes';
    document.getElementById('article-form').classList.remove('hidden');
}

async function deleteArticle(id) {
    if (!confirm('Delete this article?')) return;

    try {
        await api('/articles/' + id, 'DELETE');
        showMessage('Article deleted');
        loadArticles();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 7. COMMENTS
async function openComments(type, id, title) {
    commentTarget = { type, id };
    document.getElementById('comments-modal-title').textContent = 'Comments: ' + title;
    document.getElementById('comments-modal').classList.remove('hidden');
    document.getElementById('comment-form').classList.toggle('hidden', !token);
    document.getElementById('comment-login-hint').classList.toggle('hidden', Boolean(token));
    await loadComments();
}

async function loadComments() {
    if (!commentTarget) return;

    const list = document.getElementById('comments-list');
    list.innerHTML = '';
    list.appendChild(makeEl('p', 'muted-text', 'Loading comments...'));

    try {
        const path = commentTarget.type === 'article'
            ? '/comments/article/' + commentTarget.id
            : '/comments/news/' + encodeURIComponent(commentTarget.id);

        const res = await api(path);
        const comments = res.data || [];
        list.innerHTML = '';

        if (comments.length === 0) {
            list.appendChild(makeEl('p', 'muted-text', 'No comments yet.'));
            return;
        }

        for (const comment of comments) {
            const box = makeEl('div', 'comment-item');
            const header = makeEl('div', 'comment-header');
            const name = makeEl('strong', '', comment.user ? comment.user.name : 'User');
            const date = makeEl('span', '', new Date(comment.createdAt).toLocaleString());
            header.append(name, date);

            box.appendChild(header);
            box.appendChild(makeEl('p', '', comment.content));

            if (user && user.id === comment.userId) {
                const actions = makeEl('div', 'card-actions');
                const editBtn = makeEl('button', 'btn btn-secondary btn-sm', 'Edit');
                editBtn.onclick = () => editComment(comment.id, comment.content);

                const deleteBtn = makeEl('button', 'btn btn-danger btn-sm', 'Delete');
                deleteBtn.onclick = () => deleteComment(comment.id);

                actions.append(editBtn, deleteBtn);
                box.appendChild(actions);
            }

            list.appendChild(box);
        }
    } catch (error) {
        list.innerHTML = '';
        list.appendChild(makeEl('p', 'muted-text', 'Could not load comments: ' + error.message));
    }
}

async function editComment(id, oldText) {
    const newText = prompt('Update your comment:', oldText);
    if (!newText || !newText.trim()) return;

    try {
        await api('/comments/' + id, 'PUT', { content: newText.trim() });
        showMessage('Comment updated');
        loadComments();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function deleteComment(id) {
    if (!confirm('Delete this comment?')) return;

    try {
        await api('/comments/' + id, 'DELETE');
        showMessage('Comment deleted');
        loadComments();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 8. PROFILE
async function loadProfile() {
    if (!token) return;

    try {
        const profileRes = await api('/users/profile');
        const articlesRes = await api('/users/my-articles');
        const commentsRes = await api('/users/my-comments');

        const infoBox = document.getElementById('profile-info');
        infoBox.innerHTML = '';
        infoBox.appendChild(makeEl('p', '', 'Name: ' + profileRes.data.name));
        infoBox.appendChild(makeEl('p', '', 'Email: ' + profileRes.data.email));

        const myArticles = document.getElementById('my-articles-list');
        myArticles.innerHTML = '';
        if (articlesRes.data.length === 0) {
            myArticles.appendChild(makeEl('p', 'muted-text', 'You have not written any articles yet.'));
        } else {
            for (const a of articlesRes.data) {
                const card = makeEl('article', 'card');
                card.appendChild(makeEl('h3', '', a.title));
                card.appendChild(makeEl('p', '', a.content));
                myArticles.appendChild(card);
            }
        }

        const myComments = document.getElementById('my-comments-list');
        myComments.innerHTML = '';
        if (commentsRes.data.length === 0) {
            myComments.appendChild(makeEl('p', 'muted-text', 'You have not posted any comments yet.'));
        } else {
            for (const c of commentsRes.data) {
                const item = makeEl('div', 'comment-item');
                item.appendChild(makeEl('p', '', c.content));
                item.appendChild(makeEl('p', 'card-meta', new Date(c.createdAt).toLocaleString()));
                myComments.appendChild(item);
            }
        }
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 9. BUTTON & FORM EVENTS
document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.onclick = () => showSection(btn.dataset.section);
});

document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.onclick = () => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        newsCategory = btn.dataset.cat;
        loadNews();
    };
});

document.getElementById('refresh-news-btn').onclick = loadNews;
document.getElementById('refresh-breaches-btn').onclick = loadBreaches;

// Auth modal
document.getElementById('open-auth-btn').onclick = () => {
    document.getElementById('auth-modal').classList.remove('hidden');
};

document.getElementById('close-auth-btn').onclick = () => {
    document.getElementById('auth-modal').classList.add('hidden');
};

document.getElementById('toggle-auth-mode').onclick = () => {
    isRegister = !isRegister;
    document.getElementById('name-group').classList.toggle('hidden', !isRegister);
    document.getElementById('auth-name').required = isRegister;
    document.getElementById('auth-modal-title').textContent = isRegister ? 'Register' : 'Login';
    document.getElementById('auth-submit-btn').textContent = isRegister ? 'Create Account' : 'Login';
    document.getElementById('auth-switch-text').textContent = isRegister
        ? 'Already have an account?'
        : "Don't have an account?";
    document.getElementById('toggle-auth-mode').textContent = isRegister ? 'Login' : 'Register';
};

document.getElementById('auth-form').onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    try {
        const path = isRegister ? '/auth/register' : '/auth/login';
        const body = isRegister ? { name, email, password } : { email, password };
        const res = await api(path, 'POST', body);

        token = res.data.token;
        user = res.data.user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        document.getElementById('auth-modal').classList.add('hidden');
        document.getElementById('auth-form').reset();
        updateAuthUI();
        showMessage(res.message);
        loadArticles();
    } catch (error) {
        showMessage(error.message, 'error');
    }
};

document.getElementById('logout-btn').onclick = async () => {
    try {
        await api('/auth/logout', 'POST');
    } catch {
        // Ignore error if token already expired
    }
    token = '';
    user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthUI();
    showSection('news');
    showMessage('Logged out');
};

// Article form
document.getElementById('toggle-article-form-btn').onclick = () => {
    document.getElementById('article-edit-id').value = '';
    document.getElementById('article-form').reset();
    document.getElementById('article-form-title').textContent = 'Create New Article';
    document.getElementById('article-submit-btn').textContent = 'Publish';
    document.getElementById('article-form').classList.toggle('hidden');
};

document.getElementById('cancel-article-btn').onclick = () => {
    document.getElementById('article-form').classList.add('hidden');
    document.getElementById('article-form').reset();
};

document.getElementById('article-form').onsubmit = async (e) => {
    e.preventDefault();
    const editId = document.getElementById('article-edit-id').value;
    const body = {
        title: document.getElementById('article-title').value.trim(),
        articleImage: document.getElementById('article-image').value.trim(),
        content: document.getElementById('article-content').value.trim()
    };

    try {
        if (editId) {
            await api('/articles/' + editId, 'PUT', body);
            showMessage('Article updated');
        } else {
            await api('/articles', 'POST', body);
            showMessage('Article published');
        }
        document.getElementById('article-form').classList.add('hidden');
        document.getElementById('article-form').reset();
        loadArticles();
    } catch (error) {
        showMessage(error.message, 'error');
    }
};

// Comments modal
document.getElementById('close-comments-btn').onclick = () => {
    document.getElementById('comments-modal').classList.add('hidden');
    commentTarget = null;
};

document.getElementById('comment-form').onsubmit = async (e) => {
    e.preventDefault();
    if (!commentTarget) return;

    const input = document.getElementById('comment-input');
    const content = input.value.trim();
    if (!content) return;

    const body = commentTarget.type === 'article'
        ? { content, articleId: commentTarget.id }
        : { content, newsId: commentTarget.id };

    try {
        await api('/comments', 'POST', body);
        input.value = '';
        showMessage('Comment added');
        loadComments();
    } catch (error) {
        showMessage(error.message, 'error');
    }
};

// 10. START APP
updateAuthUI();
loadNews();
