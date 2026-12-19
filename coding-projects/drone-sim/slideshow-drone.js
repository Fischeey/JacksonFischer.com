let slideIndexDrone = 1;
showSlidesDrone(slideIndexDrone);

function plusSlidesDrone(n) {
  showSlidesDrone(slideIndexDrone += n);
}

function currentSlideDrone(n) {
  showSlidesDrone(slideIndexDrone = n);
}

function showSlidesDrone(n) {
  let i;
  let x = document.getElementsByClassName("mySlidesDrone");
  let dots = document.getElementsByClassName("dot");
  if (n > x.length) { slideIndexDrone = 1; }
  if (n < 1) { slideIndexDrone = x.length; }
  for (i = 0; i < x.length; i++) {
    x[i].style.display = "none";
  }
  for (i = 0; i < dots.length; i++) {
    dots[i].className = dots[i].className.replace(" active", "");
  }
  x[slideIndexDrone - 1].style.display = "block";
  if (dots[slideIndexDrone - 1]) {
    dots[slideIndexDrone - 1].className += " active";
  }
}
