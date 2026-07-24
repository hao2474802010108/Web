const form = document.getElementById('dateForm');
const foodInputs = [...document.querySelectorAll('input[name="food"]')];
const drinkInputs = [...document.querySelectorAll('input[name="drink"]')];
const foodCount = document.getElementById('foodCount');
const drinkCount = document.getElementById('drinkCount');
const dateInput = document.getElementById('dateInput');
const timeInput = document.getElementById('timeInput');
const formMessage = document.getElementById('formMessage');
const emptyTicket = document.getElementById('emptyTicket');
const generatedTicket = document.getElementById('generatedTicket');
const ticketCanvas = document.getElementById('ticketCanvas');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const celebrationLayer = document.getElementById('celebrationLayer');
const toast = document.getElementById('toast');
const ambientHearts = document.querySelector('.ambient-hearts');
const ambientBubbles = document.querySelector('.ambient-bubbles');

let lastTicketData = null;
let toastTimer;

const CANVAS_FONT_STACK = '"Calibri", "Segoe UI", Arial, sans-serif';
const CANVAS_EMOJI_STACK = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

function canvasFont(weight, size) {
  return `${weight} ${size}px ${CANVAS_FONT_STACK}`;
}

function emojiFont(size) {
  return `${size}px ${CANVAS_EMOJI_STACK}`;
}

function localDateForInput(date = new Date()) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

dateInput.min = localDateForInput();
dateInput.value = localDateForInput(new Date(Date.now() + 24 * 60 * 60 * 1000));
timeInput.value = '18:30';

function updateCounters() {
  foodCount.textContent = foodInputs.filter((item) => item.checked).length;
  drinkCount.textContent = drinkInputs.filter((item) => item.checked).length;
}

[...foodInputs, ...drinkInputs].forEach((input) => {
  input.addEventListener('change', updateCounters);
});

function createAmbientHearts() {
  const icons = ['♡', '♥', '💗'];
  for (let i = 0; i < 15; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = icons[Math.floor(Math.random() * icons.length)];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${14 + Math.random() * 20}px`;
    heart.style.animationDuration = `${10 + Math.random() * 12}s`;
    heart.style.animationDelay = `${-Math.random() * 18}s`;
    ambientHearts.appendChild(heart);
  }
}

function createAmbientBubbles() {
  if (!ambientBubbles) return;

  const themes = ['bubble-pink', 'bubble-blue', 'bubble-white'];
  const total = window.innerWidth <= 680 ? 10 : 17;

  for (let i = 0; i < total; i += 1) {
    const bubble = document.createElement('span');
    const driftA = -28 + Math.random() * 56;
    const driftB = -34 + Math.random() * 68;
    const driftC = -24 + Math.random() * 48;

    bubble.className = `floating-bubble ${themes[i % themes.length]}`;
    bubble.style.left = `${-4 + Math.random() * 108}%`;
    bubble.style.setProperty('--size', `${38 + Math.random() * 105}px`);
    bubble.style.setProperty('--opacity', `${0.18 + Math.random() * 0.24}`);
    bubble.style.setProperty('--duration', `${22 + Math.random() * 22}s`);
    bubble.style.setProperty('--delay', `${-Math.random() * 34}s`);
    bubble.style.setProperty('--drift-a', `${driftA}px`);
    bubble.style.setProperty('--drift-b', `${driftB}px`);
    bubble.style.setProperty('--drift-c', `${driftC}px`);

    ambientBubbles.appendChild(bubble);
  }
}

function getSelectedValues(inputs) {
  return inputs
    .filter((item) => item.checked)
    .map((item) => ({ name: item.value, emoji: item.dataset.emoji || '💗' }));
}

function formatDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(`${dateValue}T00:00:00`);
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}

function getFormData() {
  const foods = getSelectedValues(foodInputs);
  const drinks = getSelectedValues(drinkInputs);
  const otherFood = document.getElementById('otherFood').value.trim();
  const otherDrink = document.getElementById('otherDrink').value.trim();

  if (otherFood) foods.push({ name: otherFood, emoji: '✨' });
  if (otherDrink) drinks.push({ name: otherDrink, emoji: '✨' });

  return {
    foods,
    drinks,
    date: dateInput.value,
    dateText: formatDate(dateInput.value),
    time: timeInput.value,
    timeSlot: document.querySelector('input[name="timeSlot"]:checked')?.value || '',
    babyName: document.getElementById('babyName').value.trim() || 'Em Bé',
    receiverName: document.getElementById('receiverName').value.trim() || 'Người thương',
    note: document.getElementById('noteInput').value.trim() || 'Nhớ đến đúng giờ và mang theo thật nhiều yêu thương nha! 💕'
  };
}

function validateData(data) {
  if (!data.foods.length) return 'Em Bé chọn ít nhất một món ăn nha 💗';
  if (!data.drinks.length) return 'Em Bé chọn ít nhất một món nước nha 🧋';
  if (!data.date) return 'Mình chọn ngày đi ăn trước nha 📅';
  if (!data.time) return 'Đừng quên chọn giờ gặp nhau nhé ⏰';
  return '';
}

function roundRect(ctx, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawText(ctx, text, x, y, options = {}) {
  const {
    font = canvasFont(700, 34),
    color = '#554451',
    align = 'left',
    baseline = 'alphabetic'
  } = options;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
  ctx.font = options.font || canvasFont(400, 31);
  ctx.fillStyle = options.color || '#6e5d69';
  ctx.textAlign = options.align || 'left';
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, text, maxWidth);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return lines.length * lineHeight;
}

function drawDottedLine(ctx, x1, y, x2, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawScallops(ctx, y, top = true) {
  const radius = 20;
  const start = 65;
  const end = 1135;
  ctx.fillStyle = '#fffafc';
  for (let x = start; x <= end; x += radius * 2) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!top) {
    // Kept for visual symmetry if a second style is desired later.
  }
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && ctx.measureText(`${shortened}…`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function getPillRowCount(ctx, items, maxWidth) {
  let x = 0;
  let rows = 1;
  ctx.font = canvasFont(700, 28);

  items.forEach((item) => {
    const label = `${item.emoji} ${item.name}`;
    const width = Math.min(ctx.measureText(label).width + 40, maxWidth);
    if (x > 0 && x + width > maxWidth) {
      rows += 1;
      x = 0;
    }
    x += width + 12;
  });

  return rows;
}

function drawPillList(ctx, items, startX, startY, maxWidth, theme) {
  const bg = theme === 'blue' ? '#e9f7ff' : '#ffeaf2';
  const border = theme === 'blue' ? '#bce3f8' : '#f8c5d9';
  const textColor = theme === 'blue' ? '#3f7899' : '#9a4c70';
  let x = startX;
  let y = startY;
  const lineHeight = 66;
  ctx.font = canvasFont(700, 28);

  items.forEach((item) => {
    const rawLabel = `${item.emoji} ${item.name}`;
    const width = Math.min(ctx.measureText(rawLabel).width + 40, maxWidth);
    if (x + width > startX + maxWidth) {
      x = startX;
      y += lineHeight;
    }
    const label = fitText(ctx, rawLabel, width - 40);
    roundRect(ctx, x, y, width, 48, 24, bg, border, 2);
    drawText(ctx, label, x + 20, y + 25, {
      font: canvasFont(700, 27),
      color: textColor,
      baseline: 'middle'
    });
    x += width + 12;
  });

  return y + 48;
}

function drawTicket(data) {
  let ctx = ticketCanvas.getContext('2d');
  const w = ticketCanvas.width;
  const foodRows = getPillRowCount(ctx, data.foods, 890);
  const drinkRows = getPillRowCount(ctx, data.drinks, 890);
  const extraRows = Math.max(0, foodRows - 1) + Math.max(0, drinkRows - 1);
  ticketCanvas.height = 1500 + extraRows * 66;
  ctx = ticketCanvas.getContext('2d');
  const h = ticketCanvas.height;

  ctx.clearRect(0, 0, w, h);

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, '#fff8fb');
  gradient.addColorStop(0.52, '#ffe8f1');
  gradient.addColorStop(1, '#eaf8ff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Decorative blobs
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(135, 145, 115, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d6f1ff';
  ctx.beginPath();
  ctx.arc(1060, 190, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd3e4';
  ctx.beginPath();
  ctx.arc(1020, 1340, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  roundRect(ctx, 58, 50, w - 116, h - 100, 52, '#ffffffee', '#ffffff', 6);
  roundRect(ctx, 84, 76, w - 168, h - 152, 42, null, '#efbfd3', 4);
  ctx.save();
  ctx.setLineDash([14, 13]);
  roundRect(ctx, 101, 93, w - 202, h - 186, 34, null, '#d6eefa', 3);
  ctx.restore();

  drawScallops(ctx, 50, true);
  drawScallops(ctx, h - 50, false);

  drawText(ctx, '🧸', 145, 175, { font: emojiFont(94), align: 'center' });
  drawText(ctx, '🌸', 1050, 170, { font: emojiFont(76), align: 'center' });
  drawText(ctx, '💗', 1000, 275, { font: emojiFont(48), align: 'center' });
  drawText(ctx, '✨', 210, 285, { font: emojiFont(46), align: 'center' });

  drawText(ctx, 'PHIẾU HẸN HÒ', w / 2, 185, {
    font: canvasFont(700, 66),
    color: '#d85d93',
    align: 'center'
  });
  drawText(ctx, 'một cuộc hẹn thật ngọt ngào dành cho Em Bé', w / 2, 237, {
    font: canvasFont(400, 27),
    color: '#8a7281',
    align: 'center'
  });

  roundRect(ctx, 160, 285, w - 320, 92, 46, '#fff0f6', '#f6cadc', 2);
  drawText(ctx, `${data.babyName}  💌  ${data.receiverName}`, w / 2, 333, {
    font: canvasFont(700, 34),
    color: '#a14670',
    align: 'center',
    baseline: 'middle'
  });

  drawDottedLine(ctx, 150, 420, w - 150, '#edc5d6');

  drawText(ctx, '🍽️  HÔM NAY MÌNH ĂN', 155, 480, {
    font: canvasFont(700, 31),
    color: '#a24770'
  });
  let currentY = drawPillList(ctx, data.foods, 155, 510, 890, 'pink') + 50;

  drawText(ctx, '🥤  THỨC UỐNG ĐI KÈM', 155, currentY, {
    font: canvasFont(700, 31),
    color: '#417b9d'
  });
  currentY = drawPillList(ctx, data.drinks, 155, currentY + 30, 890, 'blue') + 55;

  roundRect(ctx, 145, currentY, w - 290, 175, 30, '#fffafc', '#f4d0df', 3);
  drawText(ctx, '📅', 200, currentY + 54, { font: emojiFont(48), baseline: 'middle' });
  drawText(ctx, 'Ngày hẹn', 255, currentY + 38, {
    font: canvasFont(700, 25),
    color: '#9d7c8f'
  });
  drawText(ctx, data.dateText, 255, currentY + 82, {
    font: canvasFont(700, 31),
    color: '#5f4857'
  });

  drawText(ctx, '⏰', 675, currentY + 54, { font: emojiFont(48), baseline: 'middle' });
  drawText(ctx, 'Giờ gặp', 735, currentY + 38, {
    font: canvasFont(700, 25),
    color: '#7b91a0'
  });
  drawText(ctx, `${data.time} · ${data.timeSlot}`, 735, currentY + 82, {
    font: canvasFont(700, 31),
    color: '#4b6575'
  });

  currentY += 215;
  roundRect(ctx, 145, currentY, w - 290, 215, 30, '#edf9ff', '#cae9f8', 3);
  drawText(ctx, '💬  LỜI NHẮN NHỎ', 190, currentY + 52, {
    font: canvasFont(700, 28),
    color: '#4a82a3'
  });
  drawWrappedText(ctx, `“${data.note}”`, 190, currentY + 82, w - 380, 42, {
    font: canvasFont(400, 29),
    color: '#625461'
  });

  currentY += 255;
  drawText(ctx, 'Mang theo nụ cười, một chiếc bụng đói và thật nhiều yêu thương!', w / 2, currentY, {
    font: canvasFont(400, 27),
    color: '#856f7d',
    align: 'center'
  });
  drawText(ctx, '🧸  💗  🌷  💌  ✨', w / 2, currentY + 70, {
    font: emojiFont(50),
    align: 'center'
  });
  drawText(ctx, 'Hẹn gặp nhau nhé!', w / 2, currentY + 125, {
    font: canvasFont(700, 41),
    color: '#da6397',
    align: 'center'
  });
}

function celebrate() {
  const icons = ['💗', '💕', '🌸', '🌷', '🧸', '✨', '💌'];
  for (let i = 0; i < 42; i += 1) {
    const item = document.createElement('span');
    item.className = 'confetti-item';
    item.textContent = icons[Math.floor(Math.random() * icons.length)];
    item.style.left = `${Math.random() * 100}%`;
    item.style.fontSize = `${20 + Math.random() * 30}px`;
    item.style.animationDelay = `${Math.random() * 0.8}s`;
    item.style.animationDuration = `${3.2 + Math.random() * 2.2}s`;
    celebrationLayer.appendChild(item);
    item.addEventListener('animationend', () => item.remove());
  }
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function canvasToBlob() {
  return new Promise((resolve) => ticketCanvas.toBlob(resolve, 'image/png', 1));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = getFormData();
  const error = validateData(data);

  if (error) {
    formMessage.textContent = error;
    showToast(error);
    return;
  }

  formMessage.textContent = '';
  lastTicketData = data;
  drawTicket(data);
  emptyTicket.hidden = true;
  generatedTicket.hidden = false;
  celebrate();
  showToast('Tạo phiếu hẹn thành công rồi nè! 💗');

  setTimeout(() => {
    document.getElementById('ticketPreviewWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 150);
});

downloadBtn.addEventListener('click', () => {
  if (!lastTicketData) return;
  const link = document.createElement('a');
  link.download = `phieu-hen-${lastTicketData.babyName.toLowerCase().replace(/\s+/g, '-')}.png`;
  link.href = ticketCanvas.toDataURL('image/png', 1);
  link.click();
  showToast('Đã lưu phiếu hẹn vào máy 💕');
});

shareBtn.addEventListener('click', async () => {
  if (!lastTicketData) return;

  const shareText = `${lastTicketData.babyName} muốn ăn ${lastTicketData.foods.map((item) => item.name).join(', ')} và uống ${lastTicketData.drinks.map((item) => item.name).join(', ')} vào ${lastTicketData.dateText}, lúc ${lastTicketData.time}.`;

  try {
    const blob = await canvasToBlob();
    const file = new File([blob], 'phieu-hen-em-be.png', { type: 'image/png' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        title: 'Phiếu hẹn của Em Bé 💗',
        text: shareText,
        files: [file]
      });
      showToast('Đã mở bảng chia sẻ 💌');
      return;
    }

    if (navigator.share) {
      await navigator.share({ title: 'Phiếu hẹn của Em Bé 💗', text: shareText });
      showToast('Đã mở bảng chia sẻ 💌');
      return;
    }

    await navigator.clipboard.writeText(shareText);
    showToast('Đã sao chép nội dung phiếu hẹn ✨');
  } catch (error) {
    if (error?.name !== 'AbortError') {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('Đã sao chép nội dung để gửi người ấy ✨');
      } catch {
        showToast('Hãy bấm “Lưu phiếu” rồi gửi ảnh cho người ấy nhé 💗');
      }
    }
  }
});

createAmbientHearts();
createAmbientBubbles();
updateCounters();
