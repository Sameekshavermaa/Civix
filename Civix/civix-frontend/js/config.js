/* ============================================================
   Civix – Global Configuration
   ============================================================ */

const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const defaultApiBase = isLocalHost ? 'http://localhost:8080/api' : '/api';
const defaultAiBase = isLocalHost ? 'http://localhost:5001' : '/api';

const CivixConfig = {
    API_BASE: window.CIVIX_API_BASE || defaultApiBase,
    AI_BASE: window.CIVIX_AI_BASE || defaultAiBase,
    TOKEN_KEY: 'civix_access_token',
    REFRESH_KEY: 'civix_refresh_token',
    USER_KEY: 'civix_user',
    DEFAULT_SOCIETY_ID: 1,
    APP_NAME: 'Civix',
    VERSION: '1.0.0'
};
