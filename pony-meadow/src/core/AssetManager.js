/**
 * Менеджер ресурсов и реестр спрайт-листов / векторных ригов.
 *
 * По умолчанию все 6 пони рендерятся векторным скелетным ригом (максимальная чёткость
 * на любом Android-планшете, 100% офлайн-работа и стиль мультсериала MLP:FiM).
 * При этом архитектура уже поддерживает подключение внешних спрайт-листов (PNG + метаданные
 * кадров) для любых персонажей или будущих объектов — достаточно вызвать loadSpriteSheet().
 */

export class AssetManager {
  constructor() {
    /** @type {Map<string, { image: HTMLImageElement, meta: object }>} */
    this.spriteSheets = new Map();
    /** @type {Map<string, { type: 'vector' | 'spritesheet', id: string }>} */
    this.characterBackends = new Map();
  }

  /** Регистрирует персонажей на векторный скелетный рендерер. */
  registerVectorCharacters(definitions) {
    for (const def of definitions) {
      this.characterBackends.set(def.id, { type: 'vector', id: def.id });
    }
  }

  /**
   * Загружает спрайт-лист (PNG/WebP/DataURL) и привязывает его к ключу.
   * @param {string} id - Идентификатор персонажа или объекта
   * @param {string} src - URL или base64 data URI изображения
   * @param {object} meta - Описание сетки/анимаций { frameW, frameH, animations: { walk: { row, frames, fps } } }
   */
  async loadSpriteSheet(id, src, meta) {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
    this.spriteSheets.set(id, { image, meta });
    this.characterBackends.set(id, { type: 'spritesheet', id });
    return { image, meta };
  }

  /** Возвращает тип бэкенда отрисовки для данного персонажа. */
  getBackend(id) {
    return this.characterBackends.get(id) || { type: 'vector', id };
  }

  /** Возвращает загруженный спрайт-лист, если он был подключён. */
  getSpriteSheet(id) {
    return this.spriteSheets.get(id) || null;
  }
}
