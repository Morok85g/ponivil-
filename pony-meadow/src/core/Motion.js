/**
 * Общие настройки движения сцены:
 *  - единое время анимации окружения (травы, листвы, облаков) на кадр;
 *  - учёт системной настройки «уменьшить движение» (prefers-reduced-motion).
 *
 * Когда пользователь просит уменьшить движение, покачивание травы и листвы,
 * дрейф облаков и лишние idle-микроанимации отключаются. Ходьба и полёт
 * работают как обычно — это часть управления персонажем.
 */

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

let reduceQuery = null;
let reduced = false;
let listening = false;
let animTimeValue = 0;

function readPreference() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    if (!reduceQuery) reduceQuery = window.matchMedia(REDUCE_QUERY);
    return Boolean(reduceQuery.matches);
  } catch {
    return false;
  }
}

/** Запускает отслеживание системной настройки (можно вызывать несколько раз). */
export function initMotionPreference() {
  reduced = readPreference();
  if (listening || !reduceQuery) return reduced;
  listening = true;
  const onChange = (event) => {
    reduced = Boolean(event.matches);
  };
  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onChange);
  else if (reduceQuery.addListener) reduceQuery.addListener(onChange);
  return reduced;
}

if (typeof window !== 'undefined') initMotionPreference();

/** true, если пользователь просит уменьшить движение. */
export function reducedMotion() {
  return reduced;
}

/** Запоминает время кадра для анимаций окружения (травы, листвы, облаков). */
export function setAnimTime(t) {
  animTimeValue = t;
}

export function animTime() {
  return animTimeValue;
}

/**
 * Плавное покачивание по синусу. Возвращает 0, если движение уменьшено.
 * @param {number} speed скорость колебания (рад/с)
 * @param {number} seed фаза (например, от координаты x, чтобы соседи не совпадали)
 */
export function swayWave(speed, seed = 0) {
  if (reduced) return 0;
  return Math.sin(animTimeValue * speed + seed);
}
