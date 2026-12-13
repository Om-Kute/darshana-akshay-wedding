/* Premium layer: load AFTER script.js */
(() => {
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
