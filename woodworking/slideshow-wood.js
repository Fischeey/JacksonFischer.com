let slideIndexWood = [1, 1, 1];
let slideIdWood = ["mySlidesDesk", "mySlidesCoffee", "mySlidesGate"];

showSlidesWood(1, 0);
showSlidesWood(1, 1);
showSlidesWood(1, 2);

function plusSlidesWood(n, no) {
  showSlidesWood(slideIndexWood[no] += n, no);
}

function currentSlideWood(n, no) {
  slideIndexWood[no] = n;
  showSlidesWood(n, no);
}

function showSlidesWood(n, no) {
  let i;
  let x = document.getElementsByClassName(slideIdWood[no]);
  if (n > x.length) { slideIndexWood[no] = 1; }
  if (n < 1) { slideIndexWood[no] = x.length; }
  for (i = 0; i < x.length; i++) {
    x[i].style.display = "none";
  }
  x[slideIndexWood[no] - 1].style.display = "block";
}

// Function to scroll between horizontal panels and update indicator for woodworking
function scrollWoodPanels(direction) {
    const container = document.querySelector('.panels-scroll');
    if (!container) return;
    const panelWidth = container.clientWidth;
    container.scrollBy({ left: direction * panelWidth, behavior: 'smooth' });
}

// Update panel indicator on scroll for woodworking
document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.panels-scroll');
    const indicator = document.getElementById('panelIndicator');
    if (!container || !indicator) return;

    const panels = container.querySelectorAll('.snap-panel');
    
    container.addEventListener('scroll', () => {
        const scrollLeft = container.scrollLeft;
        const panelWidth = container.clientWidth;
        const currentIndex = Math.round(scrollLeft / panelWidth) + 1;
        indicator.textContent = `${currentIndex} / ${panels.length}`;
        
        // Hide/show left/right nav buttons at edges
        const prevBtn = document.querySelector('.prev-panel-btn');
        const nextBtn = document.querySelector('.next-panel-btn');
        if (prevBtn) prevBtn.style.opacity = scrollLeft <= 10 ? '0.3' : '1';
        if (nextBtn) nextBtn.style.opacity = scrollLeft >= (panels.length - 1) * panelWidth - 10 ? '0.3' : '1';
    });
});
