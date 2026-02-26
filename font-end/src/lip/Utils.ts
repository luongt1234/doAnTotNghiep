export const handleSessionExpired = () => {
    localStorage.removeItem('auth-storage');
    localStorage.removeItem('key');
    localStorage.removeItem('role');
    localStorage.removeItem('tabActive');
}
