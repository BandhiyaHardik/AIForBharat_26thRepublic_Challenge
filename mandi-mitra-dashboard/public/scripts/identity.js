(function () {
  const AUTH_KEY = 'mandi-mitra-auth-state';
  const DEFAULT_NAME = 'Farmer';
  const DEFAULT_ACCOUNT = 'f001';

  const sanitise = (value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    }
    return undefined;
  };

  const extractName = (source) => {
    if (!source) {
      return undefined;
    }

    if (typeof source === 'string') {
      return sanitise(source);
    }

    if (typeof source === 'object') {
      if (source.en) {
        return sanitise(source.en);
      }
      const firstValue = Object.values(source)[0];
      if (typeof firstValue === 'string') {
        return sanitise(firstValue);
      }
    }

    return undefined;
  };

  const normaliseAccount = (value) => {
    const cleaned = sanitise(value);
    if (!cleaned) {
      return undefined;
    }

    const compact = cleaned.toLowerCase().replace(/\s+/g, '');

    if (/^f\d+$/.test(compact)) {
      const digits = compact.slice(1);
      return `f${digits.padStart(3, '0')}`;
    }

    if (/^\d+$/.test(compact)) {
      return `f${compact.padStart(3, '0')}`;
    }

    const extractedDigits = compact.replace(/\D/g, '');
    if (extractedDigits) {
      return `f${extractedDigits.slice(-3).padStart(3, '0')}`;
    }

    return DEFAULT_ACCOUNT;
  };

  const readLocalAuth = () => {
    try {
      const raw = window.localStorage.getItem(AUTH_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      return {
        name: extractName(parsed.name) ?? extractName(parsed.rawName),
        account: normaliseAccount(parsed.account),
      };
    } catch (error) {
      console.warn('Unable to read local auth identity', error);
      return null;
    }
  };

  const updateDom = (identity) => {
    const safeName = sanitise(identity?.name) ?? DEFAULT_NAME;
    const safeAccount = normaliseAccount(identity?.account) ?? DEFAULT_ACCOUNT;

    document.querySelectorAll('[data-user-name]').forEach((element) => {
      element.textContent = safeName;
      element.setAttribute('title', safeName);
    });

    document.querySelectorAll('[data-user-account]').forEach((element) => {
      element.textContent = safeAccount;
      element.setAttribute('title', safeAccount);
    });
  };

  const persistIdentity = (identity) => {
    if (!identity || (identity.name === undefined && identity.account === undefined)) {
      return;
    }

    try {
      const raw = window.localStorage.getItem(AUTH_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const next = {
        ...parsed,
        signedIn: parsed?.signedIn ?? true,
        name: identity.name ?? parsed.name,
        account: normaliseAccount(identity.account) ?? normaliseAccount(parsed.account) ?? DEFAULT_ACCOUNT,
      };
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn('Unable to persist identity details', error);
    }
  };

  const applyIdentity = (identity) => {
    updateDom(identity);
    persistIdentity(identity);
  };

  const fetchSessionIdentity = async () => {
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'include',
        cache: 'no-store',
      });

      if (!response.ok) {
        return null;
      }

      const payload = await response.json();
      if (!payload?.authenticated) {
        return null;
      }

    const name = extractName(payload.user?.name) ?? sanitise(payload.user?.email);
    const account = normaliseAccount(payload.user?.account ?? payload.user?.email ?? payload.user?.id);
      return { name, account };
    } catch (error) {
      console.warn('Session identity lookup failed', error);
      return null;
    }
  };

  const ensureLatest = async () => {
    const sessionIdentity = await fetchSessionIdentity();
    if (sessionIdentity) {
      applyIdentity(sessionIdentity);
      return sessionIdentity;
    }
    return null;
  };

  const expose = {
    apply: applyIdentity,
    readLocal: readLocalAuth,
    refresh: ensureLatest,
  };

  window.mandiIdentity = expose;

  const localIdentity = readLocalAuth();
  if (localIdentity) {
    updateDom(localIdentity);
  } else {
    updateDom(null);
  }

  ensureLatest();
})();
