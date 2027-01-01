/** Runs at the top of <body>, before the first paint, so a dark page never flashes white. */
export const THEME_SCRIPT = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("theme")==="dark")}catch(e){}`;
