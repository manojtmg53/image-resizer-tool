const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const upload = document.getElementById('upload');
const zoomSlider = document.getElementById('zoom');
const bgColorPicker = document.getElementById('bgColor');

const sizeSelect = document.getElementById('sizeSelect');
const customSizeDiv = document.getElementById('customSize');
const customW = document.getElementById('customW');
const customH = document.getElementById('customH');

const dropZone = document.getElementById('dropZone');

let img = new Image();
let files = [];
let currentIndex = 0;

let scale = 1;
let posX = 0;
let posY = 0;

let dragging = false;
let startX = 0;
let startY = 0;

// default canvas size
canvas.width = 1000;
canvas.height = 1000;

// ========= LOAD IMAGE =========
function loadImage(file){
  const reader = new FileReader();

  reader.onload = function(e){
    img.src = e.target.result;
  };

  reader.readAsDataURL(file);

  img.onload = function(){
    resetImage();
  };
}

// ========= UPLOAD =========
upload.addEventListener('change', function(e){
  files = Array.from(e.target.files);
  currentIndex = 0;

  if(files.length){
    loadImage(files[0]);
  }
});

// ========= DRAG & DROP =========
dropZone.addEventListener('dragover', function(e){
  e.preventDefault();
  dropZone.style.background = "#eee";
});

dropZone.addEventListener('dragleave', function(){
  dropZone.style.background = "";
});

dropZone.addEventListener('drop', function(e){
  e.preventDefault();
  dropZone.style.background = "";

  files = Array.from(e.dataTransfer.files);
  currentIndex = 0;

  if(files.length){
    loadImage(files[0]);
  }
});

// ========= SIZE CONTROL =========
sizeSelect.addEventListener('change', function(){

  if(this.value === "custom"){
    customSizeDiv.style.display = "block";
    return;
  } else {
    customSizeDiv.style.display = "none";
  }

  const [w,h] = this.value.split('x');

  canvas.width = parseInt(w);
  canvas.height = parseInt(h);

  resetImage();
});

// custom size
customW.addEventListener('input', applyCustom);
customH.addEventListener('input', applyCustom);

function applyCustom(){
  if(sizeSelect.value === "custom"){
    canvas.width = parseInt(customW.value) || 1000;
    canvas.height = parseInt(customH.value) || 1000;

    resetImage();
  }
}

// ========= RESET / CENTER =========
function resetImage(){
  if(!img.src) return;

  scale = Math.min(canvas.width/img.width, canvas.height/img.height);

  zoomSlider.value = scale;

  posX = (canvas.width - img.width * scale)/2;
  posY = (canvas.height - img.height * scale)/2;

  draw();
}

function centerImage(){
  resetImage();
}

// ========= ZOOM (SMART CENTER) =========
zoomSlider.addEventListener('input', function(){

  const oldScale = scale;
  scale = parseFloat(this.value);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  posX = centerX - ((centerX - posX) * (scale / oldScale));
  posY = centerY - ((centerY - posY) * (scale / oldScale));

  draw();
});

// ========= DRAW =========
bgColorPicker.addEventListener('input', draw);

function draw(){
  ctx.fillStyle = bgColorPicker.value;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  if(img.src){
    ctx.drawImage(img, posX, posY, img.width * scale, img.height * scale);
  }
}

// ========= DRAG MOVE =========
canvas.addEventListener('mousedown', function(e){
  dragging = true;
  startX = e.offsetX - posX;
  startY = e.offsetY - posY;
  canvas.style.cursor = "grabbing";
});

canvas.addEventListener('mousemove', function(e){
  if(dragging){
    posX = e.offsetX - startX;
    posY = e.offsetY - startY;
    draw();
  }
});

canvas.addEventListener('mouseup', function(){
  dragging = false;
  canvas.style.cursor = "grab";
});

canvas.addEventListener('mouseleave', function(){
  dragging = false;
  canvas.style.cursor = "grab";
});

// ========= DOWNLOAD =========
function downloadImage(){
  const link = document.createElement('a');
  link.download = 'image_' + (currentIndex+1) + '.jpg';
  link.href = canvas.toDataURL('image/jpeg', 0.95);
  link.click();
}

// ========= BATCH DOWNLOAD =========
function downloadAll(){
  if(!files.length) return;

  let i = 0;

  function next(){
    if(i >= files.length) return;

    loadImage(files[i]);

    setTimeout(function(){
      const link = document.createElement('a');
      link.download = 'image_' + (i+1) + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();

      i++;
      next();
    }, 500);
  }

  next();
}

