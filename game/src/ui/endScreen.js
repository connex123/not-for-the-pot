// End card for ESCAPED or CAUGHT: score and distance summary, best, pardon stamp and the Restart control.
const $ = (id) => document.getElementById(id);

export function createEndScreen({ onRestart, onTitle }) {
  $('screens').insertAdjacentHTML('beforeend', `
  <section id="end" class="screen" hidden>
    <div class="endcard"><div class="stamp" id="endStamp">PARDONED</div><h1 id="endTitle">ESCAPED!</h1><div class="sub" id="endSub"></div>
      <div class="rows"><div><span>SCORE</span><b id="endScore">0</b></div><div><span>DISTANCE</span><b id="endDist">0 m</b></div><div><span>BEST</span><b id="endBest">0</b></div></div>
      <button id="btnRestart" class="btn big">↻ RUN AGAIN <kbd>R</kbd></button><button id="btnTitle" class="btn">TITLE <kbd>T</kbd></button></div>
  </section>`);
  $('btnRestart').onclick = onRestart; $('btnTitle').onclick = onTitle;
  return {
    show(v, st, escaped) {
      $('end').hidden = !v; if (!v) return;
      $('end').className = 'screen ' + (escaped ? 'win' : 'lose');
      $('endTitle').textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
      $('endSub').textContent = escaped ? 'Out the back door. Christmas dinner will be rice and stew.' : (st.reason === 'feathers' ? 'Out of feathers. Baba Tunde has the pot hot.' : 'Baba Tunde bagged you. Into the pot you go.');
      const stamp = $('endStamp'); stamp.hidden = !(escaped && st.lives === 3); stamp.textContent = 'PARDONED';
      $('endScore').textContent = Math.floor(st.score); $('endDist').textContent = Math.floor(Math.min(st.dist, 1100)) + ' m';
      $('endBest').textContent = (st.newBest ? 'NEW BEST ' : '') + st.bestScore;
    },
  };
}
