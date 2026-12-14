const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'graspvox_jwt_v2';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveAuthToken(token) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken() {
  saveAuthToken('');
}

async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach Graspvox server. Check that Spring Boot is running on ' + API_BASE);
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (response.status === 401) {
    const hadToken = Boolean(token);
    clearAuthToken();
    if (unauthorizedHandler && !options.skipAuthPrompt) {
      unauthorizedHandler(
        payload?.message || (hadToken ? 'Your session expired. Please sign in again.' : 'Please sign in to continue.')
      );
    }
    throw new Error(payload?.message || 'Sign in required.');
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Server error (${response.status})`);
  }

  return payload;
}

export async function fetchCatalog() {
  return apiFetch('/api/skills', { method: 'GET', skipAuthPrompt: true });
}

export async function registerUser({ name, email, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    skipAuthPrompt: true,
    body: JSON.stringify({ name, email, password }),
  });
}

export async function loginUser({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    skipAuthPrompt: true,
    body: JSON.stringify({ email, password }),
  });
}

export async function googleSignIn(idToken) {
  return apiFetch('/api/auth/google', {
    method: 'POST',
    skipAuthPrompt: true,
    body: JSON.stringify({ idToken }),
  });
}

export async function fetchCurrentUser() {
  return apiFetch('/api/auth/me', { method: 'GET' });
}

export async function updateSelectedPath(selectedPath) {
  return apiFetch('/api/auth/path', {
    method: 'PATCH',
    body: JSON.stringify({ selectedPath }),
  });
}

export async function fetchDashboard() {
  return apiFetch('/api/progress/dashboard', { method: 'GET' });
}

export async function syncTopicProgress({ skillSlug, topicId, mastered, practiceSolved }) {
  return apiFetch('/api/progress/topic', {
    method: 'POST',
    body: JSON.stringify({ skillSlug, topicId, mastered, practiceSolved }),
  });
}

export async function syncQuizAttempt({ skillSlug, score, totalQuestions }) {
  return apiFetch('/api/progress/quiz-attempt', {
    method: 'POST',
    body: JSON.stringify({ skillSlug, score, totalQuestions }),
  });
}

export async function syncHiddenCustomSkills(hiddenSkillSlugs) {
  return apiFetch('/api/progress/hidden-custom-skills', {
    method: 'PUT',
    body: JSON.stringify({ hiddenSkillSlugs }),
  });
}

export async function generateCustomSkill({ skillName, targetPath }) {
  return apiFetch('/api/skills/generate', {
    method: 'POST',
    body: JSON.stringify({ skillName, targetPath }),
  });
}

export async function generateAIQuiz({ skillSlug, difficulty }) {
  return apiFetch('/api/ai/quiz', {
    method: 'POST',
    body: JSON.stringify({ skillSlug, difficulty }),
  });
}

export async function translateTopicHinglish({ skillSlug, topicId }) {
  return apiFetch('/api/ai/translate-hinglish', {
    method: 'POST',
    body: JSON.stringify({ skillSlug, topicId }),
  });
}

export async function askAITeacher({
  skillName,
  topicTitle,
  concept,
  spokenScript,
  userMessage,
  languageMode,
  history,
}) {
  return apiFetch('/api/ai/teacher', {
    method: 'POST',
    body: JSON.stringify({
      skillName,
      topicTitle,
      concept,
      spokenScript,
      userMessage,
      languageMode,
      history,
    }),
  });
}
