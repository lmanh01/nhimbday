/* =====================================================
   MANH NHÍM - SCRIPT.JS
   Điều khiển trang, nút bấm và nhạc nền.
   Muốn chỉnh vị trí/kích thước nút: sửa trong style.css.
   ===================================================== */

(() => {
  'use strict';

  const scene = document.getElementById('scene');
  const music = document.getElementById('music');

  if (!scene || !music) {
    console.error('Không tìm thấy #scene hoặc #music trong index.html.');
    return;
  }

  /* Dùng chuỗi cho tên trang, đặc biệt là '3.1' và '3.2'. */
  const pages = {
    '1': {
      bg: '1/bg1.jpg',
      buttons: [
        { id: 'start-button', img: '1/1.jpg', alt: 'Bắt đầu', to: '2' }
      ]
    },

    '2': {
      bg: '2/bg2.jpg',
      audio: '2/m2.mp3',
      buttons: [
        { id: 'to-3', img: '2/2.3.jpg', alt: 'Mở phần 3', to: '3.1' },
        { id: 'to-4', img: '2/2.4.jpg', alt: 'Mở phần 4', to: '4' },
        { id: 'to-5', img: '2/2.5.jpg', alt: 'Mở phần 5', to: '5' },
        { id: 'to-6', img: '2/2.6.jpg', alt: 'Mở phần 6', to: '6' },
        { id: 'to-7', img: '2/2.7.jpg', alt: 'Mở phần 7', to: '7' },
        { id: 'to-8', img: '2/2.8.jpg', alt: 'Mở phần 8', to: '8' }
      ]
    },

    '3.1': {
      bg: '3/bg3.1.jpg',
      audio: '3/m3.mp3',
      buttons: [
        { id: 'letter-next', img: '3/3.1.jpg', alt: 'Tiếp tục', to: '3.2' }
      ]
    },

    '3.2': {
      bg: '3/bg3.2.jpg',
      /* Không khai báo audio mới: tiếp tục track m3.mp3 từ trang 3.1. */
      keepAudio: true,
      buttons: [
        { id: 'letter-back', img: '3/3.2.jpg', alt: 'Quay về menu', to: '2' }
      ]
    },

    '4': {
      bg: '4/bg4.jpg',
      audio: '4/m4.mp3',
      buttons: [
        { id: 'back-4', img: '4/4.jpg', alt: 'Quay về menu', to: '2', cls: 'back-button' }
      ]
    },

    '5': {
      bg: '5/bg5.jpg',
      audio: '5/m5.mp3',
      buttons: [
        { id: 'back-5', img: '5/5.jpg', alt: 'Quay về menu', to: '2', cls: 'back-button' }
      ]
    },

    '6': {
      bg: '6/bg6.jpg',
      audio: '6/m6.mp3',
      buttons: [
        { id: 'back-6', img: '6/6.jpg', alt: 'Quay về menu', to: '2', cls: 'back-button' }
      ]
    },

    '7': {
      bg: '7/bg7.jpg',
      audio: '7/m7.mp3',
      buttons: [
        { id: 'back-7', img: '7/7.jpg', alt: 'Quay về menu', to: '2', cls: 'back-button' }
      ]
    },

    '8': {
      bg: '8/bg8.jpg',
      audio: '8/m8.mp3',
      buttons: []
    }
  };

  let currentPage = null;
  let audioUnlocked = false;
  let transitionTimer = null;

  /* Phát nhạc. Nếu cùng một file và được yêu cầu giữ nhạc thì không reset. */
  async function setMusic(src, restart = true) {
    if (!src) {
      music.pause();
      music.removeAttribute('src');
      music.load();
      return;
    }

    const nextSrc = new URL(src, document.baseURI).href;
    const sameTrack = music.src === nextSrc;

    if (!sameTrack) {
      music.pause();
      music.src = src;
      music.loop = true;
      music.load();
    } else if (restart) {
      music.currentTime = 0;
    }

    if (audioUnlocked) {
      try {
        await music.play();
      } catch (error) {
        console.warn('Trình duyệt chưa cho phép phát nhạc:', error);
      }
    }
  }

  /* Mở khóa âm thanh sau thao tác đầu tiên của người dùng. */
  async function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;

    const page = pages[currentPage];
    if (page && page.audio) {
      try {
        await music.play();
      } catch (error) {
        console.warn('Chưa thể phát nhạc:', error);
      }
    }
  }

  /* Tạo nút hình ảnh cho từng trang. */
  function createButton(buttonInfo) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `hotspot ${buttonInfo.cls || ''}`.trim();
    button.id = buttonInfo.id;
    button.setAttribute('aria-label', buttonInfo.alt || 'Mở trang');

    const img = document.createElement('img');
    img.src = buttonInfo.img;
    img.alt = '';
    img.draggable = false;

    img.addEventListener('error', () => {
      console.error(`Không tải được ảnh nút: ${buttonInfo.img}`);
    });

    button.appendChild(img);
    button.addEventListener('click', () => goTo(buttonInfo.to));
    return button;
  }

  /* Hiển thị nội dung một trang. */
  function render(pageId, initial = false) {
    const page = pages[pageId];
    if (!page) {
      console.error(`Không tìm thấy trang: ${pageId}`);
      return;
    }

    const previousPage = currentPage;
    const shouldKeepMusic = page.keepAudio === true && previousPage === '3.1';

    scene.classList.add('fade-out');
    clearTimeout(transitionTimer);

    transitionTimer = window.setTimeout(async () => {
      scene.replaceChildren();
      scene.style.backgroundImage = `url("${page.bg}")`;

      scene.style.backgroundSize = '100% 100%';
      scene.style.backgroundPosition = 'center';

      page.buttons.forEach(info => {
        scene.appendChild(createButton(info));
      });

      currentPage = pageId;

      if (page.audio) {
        /* Vào trang 2 thì phát lại m2 từ đầu; trang khác phát nhạc riêng. */
        await setMusic(page.audio, true);
      } else if (!shouldKeepMusic) {
        setMusic(null);
      }
      /* Trang 3.2 giữ nguyên m3.mp3 và vị trí đang phát. */

      requestAnimationFrame(() => scene.classList.remove('fade-out'));
    }, initial ? 0 : 380);
  }

  /* Điều hướng giữa các trang. */
  function goTo(pageId) {
    const target = String(pageId);
    if (!pages[target] || target === currentPage) return;
    unlockAudio();
    render(target);
  }

  /* Bắt đầu ở trang 1. Âm thanh sẽ được mở khóa khi người dùng nhấn lần đầu. */
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  document.addEventListener('keydown', unlockAudio, { once: true });

  music.addEventListener('error', () => {
    console.error('Không tải được file nhạc:', music.currentSrc);
  });

  render('1', true);
})();
