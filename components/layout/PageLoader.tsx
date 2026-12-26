/**
 * Full-screen Cubie loader, shown on the first page load of a visit.
 *
 * It is plain server-rendered HTML plus a tiny inline script, so it appears
 * with the very first paint, before any JavaScript bundle arrives. The script
 * only ever touches classes on <html>:
 *   - "loader-out"  → the overlay fades away once the page has loaded (and
 *                     after MIN_SHOWN ms, so it never just flickers)
 *   - "loader-done" → it is gone for good
 * On the home page the hero renders a [data-loader-hold] marker, so there the
 * loader also waits for the hero's "cubie-hero-ready" event: the 3D logo has
 * drawn, or there is none to wait for (phones, 3D off). GIVE_UP_AFTER caps
 * the wait on a very slow connection.
 * The loader is shown once per browser tab session; later page loads skip it
 * straight away. Without JavaScript the <noscript> rule hides it.
 *
 * The 3D hero waits for "loader-out" before starting its intro, so the intro
 * isn't played behind the overlay (components/three/LogoHero.tsx).
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const MIN_SHOWN = 1100;
const GIVE_UP_AFTER = 8000;

const SCRIPT = `(function(){
var d=document.documentElement,w=window,t0=Date.now(),finished=false,loaded=false;
try{if(sessionStorage.getItem("cubie-loader")){d.classList.add("loader-done");return}sessionStorage.setItem("cubie-loader","1")}catch(e){}
function finish(){if(finished)return;finished=true;
setTimeout(function(){d.classList.add("loader-out");setTimeout(function(){d.classList.add("loader-done")},700)},Math.max(0,${MIN_SHOWN}-(Date.now()-t0)))}
function check(){if(loaded&&(w.__cubieHeroReady||!document.querySelector("[data-loader-hold]")))finish()}
w.addEventListener("cubie-hero-ready",function(){w.__cubieHeroReady=true;check()});
function onLoad(){loaded=true;check()}
if(document.readyState==="complete")onLoad();else w.addEventListener("load",onLoad);
setTimeout(finish,${GIVE_UP_AFTER});
})();`;

export function PageLoader() {
  return (
    <>
      <div id="cubie-loader" role="status" aria-label="Loading Cubie">
        <div className="cubie-loader-mark">
          <span className="cubie-loader-glow" aria-hidden="true" />
          <span className="cubie-loader-ring" aria-hidden="true" />
          {/* A plain <img>: it has to show before any JavaScript runs. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/brand/cubie-loader.webp`} alt="" width={84} height={84} fetchPriority="high" />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <noscript>
        <style>{`#cubie-loader{display:none}`}</style>
      </noscript>
    </>
  );
}
