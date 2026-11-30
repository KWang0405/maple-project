const film=document.getElementById('film'), toggle=document.getElementById('film-toggle');
let manual=false;
function playFilm(){film.play().catch(()=>{toggle.textContent='Play background';});}
film.onplay=()=>toggle.textContent='Pause background';film.onpause=()=>toggle.textContent='Play background';
toggle.onclick=()=>{manual=true;if(film.paused)playFilm();else film.pause();};
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)film.pause();else if(!manual&&!matchMedia('(prefers-reduced-motion: reduce)').matches)playFilm();}).observe(film);
