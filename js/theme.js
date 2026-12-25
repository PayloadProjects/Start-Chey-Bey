// The Light/Dark choice made in the app's sidebar, set before this page draws. No choice: the computer's setting (see static/app.css).
try {
  const theme = localStorage.getItem("theme");
  if (theme) document.documentElement.dataset.theme = theme;
} catch { /* Keep the system theme when storage is blocked. */ }
