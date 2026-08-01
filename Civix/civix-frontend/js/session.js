/* ============================================================
   Civix – Session Helpers
   ============================================================ */

const Auth = (() => {
    function getUser()  {
        try { return JSON.parse(localStorage.getItem(CivixConfig.USER_KEY)); }
        catch { return null; }
    }

    function isLoggedIn() {
        return !!localStorage.getItem(CivixConfig.TOKEN_KEY);
    }

    function isAdmin() {
        const u = getUser();
        return u && u.roles && u.roles.includes('ROLE_ADMIN');
    }

    function isResident() {
        const u = getUser();
        return u && u.roles && u.roles.includes('ROLE_RESIDENT');
    }

    function saveSession(data) {
        localStorage.setItem(CivixConfig.TOKEN_KEY, data.accessToken);
        localStorage.setItem(CivixConfig.REFRESH_KEY, data.refreshToken);
        localStorage.setItem(CivixConfig.USER_KEY, JSON.stringify(data));
    }

    function logout(silent = false) {
        if (!silent) {
            Api.auth.logout().then(() => {
                console.log('Logout API call successful');
            }).catch((err) => {
                console.error('Logout API error:', err);
            });
        }
        localStorage.removeItem(CivixConfig.TOKEN_KEY);
        localStorage.removeItem(CivixConfig.REFRESH_KEY);
        localStorage.removeItem(CivixConfig.USER_KEY);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 0);
    }

    return { getUser, isLoggedIn, isAdmin, isResident, saveSession, logout };
})();
