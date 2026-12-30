// Maneta de lumină: 0 = noapte, 1 = zi. Între ele, fundalurile trec lin, iar textul și graficele rămân lizibile.
type Pair = [day: string, night: string];
type Palette = {
  key: string;
  /** Fundaluri pe care stă text. Primul e cardul. */
  ground: Record<string, Pair>;
  /** Fundaluri de etichetă, fiecare cu textul lui. */
  soft: Record<string, Pair>;
  /** Culori care doar trec de la zi la noapte: butoane, benzi închise. */
  plain: Record<string, Pair>;
  /** Text: se închide sau se deschide până atinge contrastul cerut. */
  text: Record<string, [day: string, night: string, contrast: number, on?: string]>;
  /** Linii și serii de grafic: își păstrează nuanța, își schimbă doar luminozitatea. */
  shape: Record<string, [day: string, night: string, contrast: number]>;
};

const PALETTE: Palette = {
  key: "meridian-lumina",
  ground: { paper: ["#ffffff", "#12211b"], bg: ["#f0f4f1", "#0a1410"], field: ["#ffffff", "#182b23"] },
  soft: { active: ["#e1f1e9", "#17392c"], "good-bg": ["#dff0e7", "#17382a"], "bad-bg": ["#fdeee5", "#3a2412"] },
  plain: { deep: ["#0c3527", "#0a2a1f"], brand: ["#14654a", "#1f7d5c"], "brand-hover": ["#0f513b", "#28906b"], band: ["#14654a", "#114a37"], tip: ["#11231b", "#050b08"] },
  text: { ink: ["#11231b", "#e9f2ed", 7], muted: ["#52655b", "#a5b9af", 4.5], accent: ["#14654a", "#8ad9b5", 4.5, "active"], good: ["#1d6b45", "#74d3a1", 4.5, "good-bg"], bad: ["#a83e0c", "#ffa273", 4.5, "bad-bg"] },
  shape: { campul: ["#1b7a4e", "#2f9e6e", 2.4], silozuri: ["#dd7a24", "#d9762b", 2.4], drum: ["#4577c4", "#5a8fdc", 2.4], orange: ["#dd7a24", "#dd7a24", 2.4], "focus-card": ["#dd7a24", "#f3a95c", 2.9], edge: ["#9fb3a8", "#48655a", 1.9], zero: ["#8fa398", "#6a8277", 1.9], line: ["#d5dfd9", "#263d33", 1.25], grid: ["#e4ebe7", "#1e3129", 1.15] },
};

export type Light = { get: () => number; set: (level: number, save?: boolean) => void };
export const light = () => (window as unknown as { __light: Light }).__light;
/** Ține minte că vizitatorul a văzut indicația de la manetă. */
export const HINT_KEY = `${PALETTE.key}-vazut`;

/** Rulează înainte de prima afișare, ca pagina să nu clipească. Aceeași funcție o folosește și maneta. */
export const LIGHT_SCRIPT = `(function(P){
var R=document.documentElement,now=1;
function lin(v){return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function gam(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
function lab(h){var c=[1,3,5].map(function(i){return lin(parseInt(h.substr(i,2),16)/255)}),l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]),m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]),s=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function rgb(c){var l=Math.pow(c[0]+.3963377774*c[1]+.2158037573*c[2],3),m=Math.pow(c[0]-.1055613458*c[1]-.0638541728*c[2],3),s=Math.pow(c[0]-.0894841775*c[1]-1.291485548*c[2],3);return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(function(v){return Math.min(1,Math.max(0,v))})}
function mix(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})}
function lum(c){c=rgb(c);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function hex(c){return"#"+rgb(c).map(function(v){return("0"+Math.round(gam(v)*255).toString(16)).slice(-2)}).join("")}
for(var g in P)if(g!=="key")for(var k in P[g]){P[g][k][0]=lab(P[g][k][0]);P[g][k][1]=lab(P[g][k][1])}
function ground(k,n){var c=mix(P.ground[k][0],P.ground[k][1],n),s=Math.pow(Math.sin(Math.PI*n),1.4);c[1]-=.026*s;c[2]+=.012*s;return c}
var first=Object.keys(P.ground)[0],flip=0;
/* pragul la care negrul și albul se citesc la fel de bine pe card */
for(var i=0,a=0,b=1;i<24;i++){flip=(a+b)/2;lum(ground(first,flip))>.1791?a=flip:b=flip}
function set(level,save){
  now=Math.min(1,Math.max(0,level));
  var n=1-now,day=n<=flip,near=Math.min(1,Math.abs(n-flip)/.22),paper=ground(first,n),on={},all=[],end=day?[0,0,0]:[1,0,0],k;
  function put(name,c){R.style.setProperty("--"+name,hex(c))}
  for(k in P.ground){on[k]=mix(paper,ground(k,n),near);all.push(on[k]);put(k,on[k])}
  for(k in P.soft){on[k]=mix(paper,mix(P.soft[k][0],P.soft[k][1],n),near);put(k,on[k])}
  for(k in P.plain)put(k,mix(P.plain[k][0],P.plain[k][1],n));
  for(k in P.text){var t=P.text[k],under=t[3]?all.concat([on[t[3]]]):all,base=t[day?0:1],c=base;
    for(var i=1;i<=24&&under.some(function(u){return ratio(c,u)<t[2]+.05});i++)c=mix(base,end,i/24);
    put(k,c)}
  for(k in P.shape){var s=P.shape[k],c=s[day?0:1].slice(),i=0;
    while(i++<60&&(ratio(c,paper)<Math.min(s[2],ratio(s[day?0:1],P.ground[first][day?0:1])-.02)||lum(c)<lum(paper)!==day)){c[0]+=day?-.012:.012;if(c[0]<.2||c[0]>.9){c[1]*=.96;c[2]*=.96}}
    put(k,c)}
  R.style.setProperty("--level",now);
  R.dataset.theme=day?"light":"dark";
  if(save)try{localStorage.setItem(P.key,String(Math.round(now*100)/100))}catch(e){}
  dispatchEvent(new CustomEvent("light",{detail:now}));
}
window.__light={get:function(){return now},set:set};
var q=/[?&]light=([\\d.]+)/.exec(location.search),s=null;try{s=q?q[1]:localStorage.getItem(P.key)}catch(e){}
set(s!==null&&s!==""&&isFinite(s)?+s:matchMedia("(prefers-color-scheme: dark)").matches?0:1);
})(${JSON.stringify(PALETTE)})`;
