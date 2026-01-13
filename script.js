// Fill year in footer
document.addEventListener('DOMContentLoaded', function(){
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu toggle
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  if(toggle && nav){
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      if(nav.classList.contains('open')) nav.style.display = 'flex';
      else nav.style.display = '';
    });
  }

  // Contact form: simple fake submit
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = form.name.value.trim();
      note.textContent = 'شكراً لك ' + (name || '') + '، تم إرسال طلبك، سنتواصل معك قريباً.';
      form.reset();
      setTimeout(()=> note.textContent = '', 7000);
    });
  }

  // Product filtering and modes (home: featured only / products: choose category)
  const filterBar = document.querySelector('.filter-bar');
  const showBtn = document.getElementById('showProductsBtn');
  // Links that previously pointed to '#products' — now point to products.html in header; keep handling in case of other anchors
  const navProductLinks = document.querySelectorAll('a[href="products.html"], a[data-products-link]');
  const cards = document.querySelectorAll('.products .card');
  let productsMode = false; // false = homepage (featured only), true = user navigated to products view

  function updateSectionVisibility(){
    document.querySelectorAll('.category-section').forEach(sec=>{
      const visible = sec.querySelectorAll('.card:not(.hidden)').length;
      if(visible === 0) sec.classList.add('hidden');
      else sec.classList.remove('hidden');
    });
  }

  // Build a compact featured carousel and show it on homepage
  function renderFeaturedCarousel(){
    const container = document.getElementById('featuredCarousel');
    if(!container) return;
    container.innerHTML = '';
    const featuredCards = Array.from(document.querySelectorAll('.products .card[data-featured="true"]'));
    featuredCards.forEach(card =>{
      const clone = document.createElement('article');
      clone.className = 'featured-item';
      // extract title without the inline discount badge (to avoid duplication in the carousel)
      const h3 = card.querySelector('h3');
      let title = '';
      if(h3){
        const cloneH3 = h3.cloneNode(true);
        const badgeEl = cloneH3.querySelector('.discount-badge'); if(badgeEl) badgeEl.remove();
        title = cloneH3.textContent.trim();
      }
      const badge = card.querySelector('.discount-badge')?.textContent || '';
      const desc = card.querySelector('.product-desc')?.textContent || '';
      const orig = card.querySelector('.orig-price')?.textContent || card.querySelector('.price')?.textContent || '';
      const disc = card.querySelector('.discount-price')?.textContent || '';
      const href = card.querySelector('a[href]') ? card.querySelector('a[href]').getAttribute('href') : '#contact';

      clone.innerHTML = `
        <div>
          <h3>${title} ${badge? '<span class="discount-badge">'+badge+'</span>':''}</h3>
          <p class="product-desc">${desc}</p>
        </div>
        <div class="price-wrap">
          <p class="price">${disc? '<span class="discount-price">'+disc+'</span>':''} ${orig? '<span class="orig-price">'+orig+'</span>':''}</p>
          <a class="btn btn-secondary" href="${href}">اطلب الآن</a>
        </div>`;
      container.appendChild(clone);
    });
  }
  
  function renderBestSellers(){
    const container = document.querySelector('#bestSellers .best-grid');
    if(!container) return;
    container.innerHTML = '';
    // Prefer explicitly marked best-sellers; fallback to first four cards
    const bestCards = Array.from(document.querySelectorAll('.products .card[data-best="true"]'));
    const source = (bestCards.length ? bestCards : Array.from(document.querySelectorAll('.products .card')).slice(0,4)).slice(0,4);
    source.forEach(card=>{
      const clone = card.cloneNode(true);
      clone.classList.remove('hidden');
      clone.style.minHeight = '';
      container.appendChild(clone);
    });
  }
  
  function renderDiscounts(){
    const container = document.querySelector('#discounts .discount-grid');
    if(!container) return;
    container.innerHTML = '';
    const discs = Array.from(document.querySelectorAll('.products .card[data-discount]'));
    discs.slice(0,6).forEach(card=>{
      const clone = card.cloneNode(true);
      clone.classList.remove('hidden');
      clone.style.minHeight = '';
      container.appendChild(clone);
    });
  }
  
  function showHomeFeatured(){
    productsMode = false;
    // hide filter bar and show a short note
    if(filterBar) filterBar.style.display = 'none';
    const notes = document.querySelectorAll('.muted-note'); if(notes[0]) notes[0].style.display = 'block';
    // hide the regular grid and show carousel with featured items
    const grid = document.querySelector('.products .grid');
    if(grid) grid.classList.add('hidden');
    renderFeaturedCarousel();
    renderBestSellers();
    renderDiscounts();
    const featuredContainer = document.getElementById('featuredCarousel'); if(featuredContainer) featuredContainer.classList.remove('hidden');
  }

  function showProductsView(){
    productsMode = true;
    if(filterBar) filterBar.style.display = 'flex';
    const notes = document.querySelectorAll('.muted-note'); if(notes[0]) notes[0].style.display = 'none';
    // Show the main grid and hide the featured carousel when entering products view
    const grid = document.querySelector('.products .grid'); if(grid) grid.classList.remove('hidden');
    const featuredContainer = document.getElementById('featuredCarousel'); if(featuredContainer) featuredContainer.classList.add('hidden');
    // Reset horizontal scroll of all category lists so they start from the left
    document.querySelectorAll('.category-grid').forEach(g => { try{ g.scrollLeft = 0; }catch(e){} });
    // In products view, require the user to choose a category first: hide all items until filter clicked
    cards.forEach(card=> card.classList.add('hidden'));
    document.querySelectorAll('.category-section').forEach(sec=> sec.classList.add('hidden'));
  }

  if(filterBar){
    const buttons = filterBar.querySelectorAll('.filter-btn');
    buttons.forEach(btn=>{
      btn.addEventListener('click', ()=> {
        buttons.forEach(b=>{ b.classList.remove('active'); b.setAttribute('aria-pressed','false'); });
        btn.classList.add('active'); btn.setAttribute('aria-pressed','true');
        const filter = (btn.dataset.filter || '').trim();

        if(filter === 'all'){
          // If 'الكل' selected: on homepage show featured only, on products view show everything
          if(!productsMode){
            cards.forEach(card=>{
              if(card.dataset.featured === 'true') card.classList.remove('hidden');
              else card.classList.add('hidden');
            });
          } else {
            cards.forEach(card=> card.classList.remove('hidden'));
          }
          // Ensure products grid visible and featured carousel hidden
          const grid = document.querySelector('.products .grid'); if(grid) grid.classList.remove('hidden');
          const featuredContainer = document.getElementById('featuredCarousel'); if(featuredContainer) featuredContainer.classList.add('hidden');
        } else {
          // Show only the selected category — switch to products view and reveal matching cards only
          showProductsView();
          cards.forEach(card=>{
            const catAttr = (card.dataset.category || '').trim();
            const catTag = card.querySelector('.category-tag') ? card.querySelector('.category-tag').textContent.trim() : '';
            const cat = catAttr || catTag;
            if(cat === filter) card.classList.remove('hidden');
            else card.classList.add('hidden');
          });
          // Scroll to the selected category section for better UX
          const targetSection = document.querySelector('.category-section[data-category="'+filter+'"]');
          if(targetSection){
            targetSection.scrollIntoView({behavior:'smooth', block:'start'});
            const gridEl = targetSection.querySelector('.category-grid'); if(gridEl) gridEl.scrollLeft = 0;
          }
        }

        updateSectionVisibility();
      });
    });
  }

  // 'عرض المنتجات' button and nav link behavior — switch to products view and scroll to products section
  if(showBtn) showBtn.addEventListener('click', ()=>{
    showProductsView();
    document.getElementById('products').scrollIntoView({behavior:'smooth'});
  });
  navProductLinks.forEach(link=> link.addEventListener('click', (e)=>{
    e.preventDefault();
    showProductsView();
    document.getElementById('products').scrollIntoView({behavior:'smooth'});
  }));

  // On page load: if URL contains a 'category' param, open products view and apply it; otherwise show featured on homepage
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category');
  if(initialCategory){
    // switch to products view and simulate a filter click if possible
    showProductsView();
    const btn = document.querySelector('.filter-btn[data-filter="'+initialCategory+'"]');
    if(btn) btn.click();
    else {
      // fallback: manually show matching cards
      const cat = initialCategory;
      cards.forEach(card=>{
        if(card.dataset.category === cat) card.classList.remove('hidden');
        else card.classList.add('hidden');
      });
      updateSectionVisibility();
    }
  } else {
    showHomeFeatured();
  }

  // Editing features removed: products are static
});