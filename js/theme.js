// The Light/Dark choice made in the app's sidebar, set before this page draws. No choice: the computer's setting (see static/app.css).
if (localStorage.getItem("theme")) document.documentElement.dataset.theme = localStorage.getItem("theme");
