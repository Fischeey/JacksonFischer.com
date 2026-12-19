let slideIndex = [1,1,1,1,1,1,1,1];
let slideId = ["mySlidesSpaceship", "mySlidesGirl", "mySlidesCar","mySlidesHouse", "mySlidesGeoNodes","mySlidesBuilding", "mySlidesRock","mySlidesWeapons"]
showSlides(1, 0);
showSlides(1, 1);
showSlides(1, 2);
showSlides(1, 3);
function plusSlides(n, no) {
  showSlides(slideIndex[no] += n, no);
}
function currentSlide(n, no) {
    slideIndex[no] = n
  showSlides(n,no);
}
function showSlides(n, no) {
  let i;
  let x = document.getElementsByClassName(slideId[no]);
  if (n > x.length) {slideIndex[no] = 1}    
  if (n < 1) {slideIndex[no] = x.length}
  for (i = 0; i < x.length; i++) {
     x[i].style.display = "none";  
  }
  x[slideIndex[no]-1].style.display = "block";  
}

// Function to scroll between horizontal panels and update indicator
function scrollPanels(direction) {
    const container = document.querySelector('.panels-scroll');
    if (!container) return;
    const panelWidth = container.clientWidth;
    container.scrollBy({ left: direction * panelWidth, behavior: 'smooth' });
}

// Update panel indicator on scroll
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