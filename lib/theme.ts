export const THEME_KEY = "meridian-tema";
/** Rulează înainte de prima afișare, ca pagina să nu clipească: alegerea salvată sau setarea telefonului. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;
