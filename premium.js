/* Premium layer: load AFTER script.js */
(() => {
  // Marigold toran at the top of the hero
  const toran = document.createElement('div');
  toran.className = 'toran';
  toran.setAttribute('aria-hidden', 'true');
  const count = Math.min(24, Math.floor(innerWidth / 38));
  for (let i = 0; i < count; i++) {
    const string = document.createElement('i');
    string.style.setProperty('--h', [90, 54, 36, 54][i % 4] + 'px');
    toran.append(string);
  }
  document.querySelector('#home').append(toran);

  // Closing section
  const closing = document.createElement('footer');
  closing.className = 'dark closing';
  closing.innerHTML = `
    <p lang="mr">॥ शुभमंगल सावधान ॥</p>
    <h2>We Can’t Wait to Celebrate With You!</h2>
    <p class="script sign">Darshana &amp; Akshay</p>
    <p>24 February 2027, Wardha</p>`;
  document.querySelector('main').append(closing);

  // Hide the wishes section until a backend URL is set in script.js
  if (!CONFIG.endpoint) document.querySelector('#wishes').hidden = true;
})();
