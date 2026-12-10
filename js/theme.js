(function () {
    var STORAGE_KEY = 'theme';
    var root = document.documentElement;
    var toggleBtn = document.getElementById('theme-toggle');

    function getStoredTheme() {
        try {
            var val = localStorage.getItem(STORAGE_KEY);
            return (val === 'dark' || val === 'light') ? val : null;
        } catch (e) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {}
    }

    function getSystemTheme() {
        return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
            ? 'dark'
            : 'light';
    }

    function getCurrentTheme() {
        var attr = root.getAttribute('data-theme');
        if (attr === 'dark' || attr === 'light') {
            return attr;
        }
        return getStoredTheme() || getSystemTheme();
    }

    function syncUtterances(theme) {
        var iframe = document.querySelector('iframe.utterances-frame');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage(
                {
                    type: 'set-theme',
                    theme: theme === 'dark' ? 'github-dark' : 'github-light'
                },
                'https://utteranc.es'
            );
        }
    }

    function updateButtonState(theme) {
        if (!toggleBtn) return;
        var isDark = theme === 'dark';
        var label = isDark ? '切换为浅色模式' : '切换为深色模式';
        toggleBtn.setAttribute('aria-label', label);
        toggleBtn.setAttribute('title', label);
        toggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }

    function applyTheme(theme, persist) {
        root.setAttribute('data-theme', theme);
        updateButtonState(theme);
        syncUtterances(theme);
        if (persist) {
            saveTheme(theme);
        }
    }

    // Initialize state
    var initialTheme = getCurrentTheme();
    applyTheme(initialTheme, false);

    // Toggle on click
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            var nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme, true);
        });
    }

    // Follow system color scheme changes if user has not manually chosen a theme
    if (window.matchMedia) {
        var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        var handleSystemChange = function (e) {
            if (!getStoredTheme()) {
                applyTheme(e.matches ? 'dark' : 'light', false);
            }
        };
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleSystemChange);
        } else if (mediaQuery.addListener) {
            mediaQuery.addListener(handleSystemChange);
        }
    }

    // Sync theme across tabs
    window.addEventListener('storage', function (e) {
        if (e.key === STORAGE_KEY) {
            var next = (e.newValue === 'dark' || e.newValue === 'light')
                ? e.newValue
                : getSystemTheme();
            applyTheme(next, false);
        }
    });
})();
