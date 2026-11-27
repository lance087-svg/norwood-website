(() => {
  const grid = document.querySelector('.catalog-grid');
  const original = [...grid.children];
  const dialog = document.getElementById('photo-dialog');
  const modalPhoto = document.getElementById('photo-full');
  const modalLabel = document.getElementById('photo-view-label');
  const modalPrevious = document.getElementById('photo-prev');
  const modalNext = document.getElementById('photo-next');
  let activeViews = [];
  let activeIndex = 0;
  const newline = String.fromCharCode(10);

  function setCardView(card, img, index, views, label, flipButton) {
    const installed = index === 1;
    img.src = views[index].src;
    img.alt = views[index].alt;
    card.dataset.currentPhoto = String(index);
    label.textContent = installed ? 'Installed example' : 'Door photo';
    flipButton.textContent = installed ? 'Show door photo' : 'Show installed example';
    flipButton.setAttribute('aria-label', (installed ? 'Show door photo for ' : 'Show installed example for ') + card.querySelector('h3').textContent);
  }

  function setModalView(index) {
    if (!activeViews.length) return;
    activeIndex = (index + activeViews.length) % activeViews.length;
    modalPhoto.src = activeViews[activeIndex].src;
    modalPhoto.alt = activeViews[activeIndex].alt;
    modalLabel.textContent = activeIndex === 1 ? 'Installed example' : 'Door photo';
    modalPrevious.hidden = modalNext.hidden = activeViews.length < 2;
  }

  original.forEach(card => {
    const img = card.querySelector('.catalog-image img');
    const installedSrc = card.dataset.installedImage;
    const views = [{src: img.src, alt: img.alt || card.querySelector('h3').textContent}];
    if (installedSrc) views.push({src: new URL(installedSrc, location.href).href, alt: 'Illustrative installed example for ' + card.querySelector('h3').textContent});
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'photo-open';
    open.setAttribute('aria-label', 'Enlarge photo: ' + card.querySelector('h3').textContent);
    img.before(open);
    open.append(img);

    if (views.length > 1) {
      const controls = document.createElement('div');
      controls.className = 'photo-card-controls';
      const label = document.createElement('span');
      label.className = 'photo-view-label';
      label.setAttribute('aria-live', 'polite');
      const flip = document.createElement('button');
      flip.type = 'button';
      flip.className = 'photo-switch';
      flip.addEventListener('click', event => {
        event.stopPropagation();
        setCardView(card, img, Number(card.dataset.currentPhoto) === 0 ? 1 : 0, views, label, flip);
      });
      controls.append(label, flip);
      card.querySelector('.catalog-image').append(controls);
      setCardView(card, img, 0, views, label, flip);
    }

    open.addEventListener('click', () => {
      document.getElementById('photo-title').textContent = card.querySelector('h3').textContent;
      activeViews = views;
      setModalView(Number(card.dataset.currentPhoto || 0));
      document.getElementById('photo-details').textContent = card.querySelector('.catalog-price').textContent + newline + card.querySelector('.catalog-body p').textContent;
      dialog.showModal();
    });
  });

  modalPrevious.addEventListener('click', () => setModalView(activeIndex - 1));
  modalNext.addEventListener('click', () => setModalView(activeIndex + 1));
  document.getElementById('photo-close').onclick = () => dialog.close();
  document.getElementById('catalog-sort').onchange = event => {
    const ordered = original.slice();
    const price = c => Number(c.querySelector('.catalog-price').textContent.replace(/[^0-9.]/g, '')) || Infinity;
    if (event.target.value === 'low') ordered.sort((a,b) => price(a)-price(b));
    if (event.target.value === 'high') ordered.sort((a,b) => price(a) === Infinity ? 1 : price(b) === Infinity ? -1 : price(b)-price(a));
    if (event.target.value === 'name') ordered.sort((a,b) => a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent));
    ordered.forEach(card => grid.append(card));
  };
})();