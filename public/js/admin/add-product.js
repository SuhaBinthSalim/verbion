/* ===== IMAGE PREVIEW ===== */
const imageInput = document.getElementById('imageInput');
const preview = document.getElementById('imagePreview');

if (imageInput) {
  imageInput.addEventListener('change', () => {
    preview.innerHTML = '';

    [...imageInput.files].forEach(file => {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(file);
      img.classList.add('preview-img');
      preview.appendChild(img);
    });
  });
}

/* ===== VARIANTS ===== */
const variants = [];

function addVariant(type) {
  let price, stock;

  if (type === 'Hard_Cover') {
    price = document.getElementById('hcPrice').value;
    stock = document.getElementById('hcStock').value;
  }

  if (!price || !stock) {
    alert('Fill all fields');
    return;
  }

  variants.push({
    type,
    price,
    quantity: stock
  });

  document.getElementById('variantsInput').value =
    JSON.stringify(variants);

  alert(type + ' added');
}

window.addVariant = addVariant; // 👈 REQUIRED for onclick
