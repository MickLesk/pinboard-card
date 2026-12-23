import {
  CARD_TYPE,
  DOUBLE_TAP_WINDOW_MS,
  EDITOR_TYPE,
  HISTORY_DAYS,
  HISTORY_ROWS,
  HOLD_DELAY_MS,
  IMAGE_URL_ENTITY_DOMAINS,
  MAX_RECORDING_SECONDS,
  MEDIA_EXPIRES_SECONDS,
  MEDIA_REFRESH_MS,
  MEDIA_SOURCE_PREFIX,
  NOTE_ENTITY_DOMAINS,
  SAMPLE_IMAGE,
  SWIPE_THRESHOLD_PX,
  TILE_MIN_WIDTH_PX,
  TODO_UNDO_MS,
  CALENDAR_REFRESH_MS,
  TODO_FEATURE_MOVE,
  TODO_FEATURE_DELETE,
  TODO_FEATURE_DUE_DATE,
  TODO_FEATURE_DUE_DATETIME,
} from "./const";
import { GestureDetector, runAction, type ActionKind, type SwipeDirection } from "./actions";
import { conditionsHold, hasCountdown, normalizeConfig, parseAspectRatio, validateConfig } from "./config";
import {
  buildAgenda,
  countdown,
  localIso,
  nextYearly,
  parseMoment,
  startOfDay,
  type AgendaDay,
  type CalendarEvent,
} from "./schedule";
import { resolveLanguage, translate } from "./i18n";
import { CARD_STYLES } from "./styles";
import { describeDue, dueChange, dueFields, formatRelativeTime, sortByDue } from "./time";
import { buildToolbar } from "./markdown-toolbar";
import { UploadError, preferredAudioType, uploadAudio, uploadPicture } from "./upload";
import {
  hasChecklist,
  hasTemplate,
  isExpired,
  hasStarted,
  parseExpiry,
  parseNoteBlocks,
  resolveNoteColor,
  resolveTextColor,
  STICKY_COLOR,
  toggleChecklistLine,
} from "./notes";
import { qrModules, qrSvg } from "./qr";
import type {
  HassEntity,
  HomeAssistant,
  LogbookEntry,
  PageConfig,
  PinboardCardConfig,
  NormalizedConfig,
  ResolvedMedia,
  Side,
  Slide,
  TodoItem,
  Transition,
} from "./types";

/** One of the two faces; each carries a picture, a note and an audio layer and shows one of them. */
interface FaceView {
  el: HTMLElement;
  img: HTMLImageElement;
  placeholder: HTMLElement;
  placeholderTitle: HTMLElement;
  placeholderHelp: HTMLElement;
  placeholderIcon: HTMLElement;
  titleOverlay: HTMLElement;
  imageTag: HTMLElement;
  markers: HTMLElement;
  camera: HTMLButtonElement;
  cameraInput: HTMLInputElement;
  cameraStatus: HTMLElement;
  noteLayer: HTMLElement;
  noteHeader: HTMLElement;
  noteTitle: HTMLElement;
  noteTag: HTMLElement;
  editButton: HTMLButtonElement;
  noteBody: HTMLElement;
  noteFooter: HTMLElement;
  noteMeta: HTMLElement;
  historyButton: HTMLButtonElement;
  expandButton: HTMLButtonElement;
  historyPanel: HTMLElement;
  toolbarSlot: HTMLElement;
  noteEditor: HTMLElement;
  textarea: HTMLTextAreaElement;
  errorText: HTMLElement;
  counter: HTMLElement;
  saveButton: HTMLButtonElement;
  cancelButton: HTMLButtonElement;
  /** What the picture layer currently shows. */
  src: string;
  failed: boolean;
  resolveToken: number;
  /** Last value read from image_entity, to notice changes. */
  entityValue: string;
  markerStates: string;
  audioLayer: HTMLElement;
  audioTitle: HTMLElement;
  audioTag: HTMLElement;
  audioPlay: HTMLButtonElement;
  audioPlayIcon: HTMLElement;
  audioProgress: HTMLElement;
  audioBar: HTMLElement;
  audioTime: HTMLElement;
  audioEmpty: HTMLElement;
  audioEmptyTitle: HTMLElement;
  audioEmptyHelp: HTMLElement;
  audioMeta: HTMLElement;
  record: HTMLButtonElement;
  recordStatus: HTMLElement;
  audioSrc: string;
  audioFailed: boolean;
  audioEntityValue: string;
}

interface Elements {
  card: HTMLElement;
  stage: HTMLElement;
  scene: HTMLElement;
  faces: [FaceView, FaceView];
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  dots: HTMLElement;
  badge: HTMLElement;
  badgeIcon: HTMLElement;
  badgeLabel: HTMLElement;
  /** Tells screen readers which page a tap, swipe or key turned to. */
  live: HTMLElement;
}

interface NoteSource {
  /** The text as rendered (template results applied). */
  text: string;
  /** The text as stored, used when writing checklist ticks back. */
  raw: string;
  templated: boolean;
  /** Set for pages bound to a todo.* list. */
  todo: string;
  editable: boolean;
  error: string;
  max: number | null;
  domain: string;
  changed: string;
  entityId: string;
  /** Content of the QR code on the page, empty when there is none. */
  qr: string;
  /** The calendar.* entities listed on the page, empty when there are none. */
  calendar: string[];
  /** Which of the calendars Home Assistant knows ("10" for the first of two), so a missing one is noticed once states arrive. */
  calendarFound: string;
  calendarDays: number;
  /** The date the page counts to, as configured or read from countdown_entity; empty without a countdown. */
  countdown: string;
  countdownSet: boolean;
  countdownYearly: boolean;
  /** One-tap items under a to-do list. */
  suggestions: string[];
}

interface CalendarState {
  events?: Array<{ calendar: string; events: CalendarEvent[] }>;
  loaded: number;
  error: string;
  token: number;
  /** The calendar entities as last seen, to notice a new or changed event. */
  states?: string;
}

interface ResolvedImage {
  url: string;
  failed: boolean;
  expiresAt: number;
}

const FACE_TEMPLATE = `
  <div class="layer layer-image">
    <img alt="" draggable="false" decoding="async" />
    <div class="placeholder">
      <ha-icon icon="mdi:image-plus-outline"></ha-icon>
      <strong></strong>
      <small></small>
    </div>
    <div class="title-overlay"></div>
    <div class="markers"></div>
    <div class="tag image-tag hidden"></div>
    <button class="camera hidden" type="button"><ha-icon icon="mdi:camera-plus-outline"></ha-icon></button>
    <input class="camera-input" type="file" accept="image/*" capture="environment" hidden />
    <div class="camera-status hidden"></div>
  </div>
  <div class="layer layer-note">
    <div class="note-header">
      <ha-icon icon="mdi:note-text-outline"></ha-icon>
      <span class="title"></span>
      <span class="tag note-tag hidden"></span>
      <button class="icon-button edit" type="button"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
    </div>
    <div class="note-body"></div>
    <div class="history-panel hidden"></div>
    <div class="note-editor">
      <div class="md-toolbar-slot"></div>
      <textarea rows="4" spellcheck="true"></textarea>
      <div class="error-text"></div>
      <div class="actions">
        <span class="counter"></span>
        <button class="btn cancel" type="button"></button>
        <button class="btn primary save" type="button"></button>
      </div>
    </div>
    <div class="note-footer">
      <div class="note-meta"></div>
      <button class="icon-button history-button hidden" type="button"><ha-icon icon="mdi:history"></ha-icon></button>
      <button class="icon-button expand-button hidden" type="button"><ha-icon icon="mdi:arrow-expand"></ha-icon></button>
    </div>
  </div>
  <div class="layer layer-audio">
    <div class="note-header">
      <ha-icon icon="mdi:microphone-outline"></ha-icon>
      <span class="title audio-title"></span>
      <span class="tag audio-tag hidden"></span>
    </div>
    <div class="audio-body">
      <div class="audio-empty hidden"><strong></strong><small></small></div>
      <button class="audio-play" type="button"><ha-icon icon="mdi:play"></ha-icon></button>
      <div class="audio-progress"><div class="audio-bar"></div></div>
      <div class="audio-time">0:00</div>
    </div>
    <div class="audio-footer"><div class="audio-meta"></div></div>
    <button class="record hidden" type="button"><ha-icon icon="mdi:microphone-plus"></ha-icon></button>
    <div class="audio-status hidden"></div>
  </div>`;

const TEMPLATE = `
<style>${CARD_STYLES}</style>
<ha-card>
  <div class="stage" tabindex="0" role="button">
    <div class="scene">
      <div class="face face-a current">${FACE_TEMPLATE}</div>
      <div class="face face-b hidden-face">${FACE_TEMPLATE}</div>
    </div>
    <div class="overlay">
      <button class="nav prev hidden" type="button"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
      <button class="nav next hidden" type="button"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
      <div class="dots hidden"></div>
      <div class="badge hidden"><ha-icon></ha-icon><span></span></div>
    </div>
  </div>
  <div class="sr-only live" aria-live="polite" aria-atomic="true"></div>
</ha-card>`;

function isMediaSourceId(value: string): boolean {
  return value.startsWith(MEDIA_SOURCE_PREFIX);
}

function formatSeconds(total: number): string {
  const seconds = Math.max(0, Math.floor(total));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export class PinboardCard extends HTMLElement {
  static getConfigElement(): HTMLElement {
    return document.createElement(EDITOR_TYPE);
  }

  static getStubConfig(): PinboardCardConfig {
    return {
      type: `custom:${CARD_TYPE}`,
      title: "Pinboard",
      image: SAMPLE_IMAGE,
      note: "**Hello!** Tap the picture to read this note.\n\nMarkdown works here: lists, links, *emphasis*.",
    };
  }

  private readonly _root: ShadowRoot;
  private _config?: NormalizedConfig;
  private _rawConfig?: PinboardCardConfig;
  private _expandDialog?: HTMLDialogElement;
  private _expandedCard?: PinboardCard;
  private _hass?: HomeAssistant;
  private _lang = "en";
  private _dark = typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
  private _index = 0;
  private _current: 0 | 1 = 0;
  private _angle = 0;
  private _faceAngle: [number, number] = [0, 0];
  private _animTimer?: number;
  private _editing = false;
  private _saving = false;
  private _els?: Elements;
  private _tiles?: PinboardCard[];
  private _resolved = new Map<string, ResolvedImage>();
  private _mediaPending = false;
  private _refreshTimer?: number;
  private _autoTimer?: number;
  private _autoStepping = false;
  private _metaTimer?: number;
  private _resizeObserver?: ResizeObserver;
  private _gestures?: GestureDetector;
  private readonly _motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  private readonly _hoverQuery = window.matchMedia("(hover: hover)");
  private _lastNote?: NoteSource;
  private _visible: Slide[] = [];
  private _audio?: HTMLAudioElement;
  private _audioFace?: FaceView;
  private _recorder?: MediaRecorder;
  private _recordStream?: MediaStream;
  private _recordTimer?: number;
  private _recordStart = 0;
  /** Timeouts that hide upload and recording messages; cleared when the card leaves the page. */
  private _statusTimers = new Set<number>();
  private _templateText?: string;
  private _templateResult?: string;
  private _templateError = "";
  private _templateUnsub?: Promise<() => Promise<void>>;
  private _todoEntity = "";
  private _todoItems: TodoItem[] = [];
  private _todoKey = "";
  private _todoUnsub?: Promise<() => Promise<void>>;
  private _todoBusy = new Set<string>();
  /** A deleted to-do item waits a few seconds before it is removed, so it can be undone. */
  private _todoPendingDelete?: { entity: string; items: TodoItem[]; timer: number };
  /** While an item is dragged, list updates wait so the rows under the finger stay put. */
  private _todoDragging = false;
  private _todoDeferred = false;
  /** Events per calendar page (by its calendars and days), so turning between two calendar pages does not reload them. */
  private _calendars = new Map<string, CalendarState>();
  /** What the agenda on the page showed when it was drawn, to redraw it only when an event ends or a day begins. */
  private _agendaShown = "";
  private _markdownReady = customElements.get("ha-markdown") !== undefined;

  constructor() {
    super();
    this._root = this.attachShadow({ mode: "open" });
    this._ensureMarkdown();
  }

  connectedCallback(): void {
    this._motionQuery.addEventListener("change", this._onMotionChange);
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    this._observeResize();
    this._startTimers();
    window.clearInterval(this._metaTimer);
    this._metaTimer = window.setInterval(() => {
      this._refreshVisible();
      this._renderMeta();
      this._tickNote();
    }, 30_000);
  }

  disconnectedCallback(): void {
    this._motionQuery.removeEventListener("change", this._onMotionChange);
    document.removeEventListener("visibilitychange", this._onVisibilityChange);
    this._statusTimers.forEach((timer) => window.clearTimeout(timer));
    this._statusTimers.clear();
    this._resizeObserver?.disconnect();
    this._resizeObserver = undefined;
    this._stopTimers();
    window.clearTimeout(this._refreshTimer);
    window.clearTimeout(this._animTimer);
    window.clearInterval(this._metaTimer);
    this._metaTimer = undefined;
    this._commitTodoDelete();
    this._unsubscribeTemplate();
    this._unsubscribeTodo();
    this._stopAudio();
    this._stopRecording(true);
    this._closeExpanded();
  }

  setConfig(config: PinboardCardConfig): void {
    validateConfig(config);
    this._rawConfig = config;
    this._closeExpanded();
    this._config = normalizeConfig(config);
    this.toggleAttribute("dark", this._dark);
    this._stopTimers();
    window.clearTimeout(this._animTimer);
    this._gestures?.destroy();
    this._gestures = undefined;
    this._els = undefined;
    this._tiles = undefined;
    this._editing = false;
    this._saving = false;
    this._lastNote = undefined;
    this._resolved.clear();
    this._unsubscribeTemplate();
    this._unsubscribeTodo();
    this._resetCalendar();
    this._stopAudio();
    this._visible = this._computeVisible();
    if (this._config.layout === "grid" && this._config.entries.length > 1) {
      this._buildTiles(config);
      return;
    }
    this._build();
    this._applyConfig();
    this._index = this._startIndex();
    this._current = 0;
    this._resetPositions();
    this._renderSlide(this._els!.faces[0], this._slide);
    this._afterSlideChange(false);
    this._observeResize();
    this._startTimers();
  }

  set hass(hass: HomeAssistant) {
    const previous = this._hass;
    this._hass = hass;
    const lang = resolveLanguage(hass);
    if (lang !== this._lang) {
      this._lang = lang;
      this._applyStrings();
    }
    const dark = hass.themes?.darkMode ?? this._dark;
    if (dark !== this._dark) {
      this._dark = dark;
      this.toggleAttribute("dark", dark);
      if (this._els && this._slide.kind !== "image") this._applyNoteColor(this._currentFace, this._slide);
    }
    if (this._expandedCard) this._expandedCard.hass = hass;
    if (this._tiles) {
      for (const tile of this._tiles) tile.hass = hass;
      return;
    }
    if (!this._els) return;
    // Home Assistant hands every card a new hass object on every state change anywhere.
    // Skip the work unless one of the entities this card looks at actually changed.
    if (previous && !this._mediaPending && !this._watchedChanged(previous, hass)) return;
    if (this._mediaPending) {
      this._applyImage(this._currentFace, this._slide);
    }
    if (this._visibilityChanged(previous, hass)) this._refreshVisible();
    this._applyHass();
  }

  private _watchedChanged(previous: HomeAssistant, next: HomeAssistant): boolean {
    if (previous.states === next.states) return false;
    const slide = this._slide;
    const ids = [
      slide.note_entity,
      slide.image_entity,
      slide.audio_entity,
      slide.todo_entity,
      slide.qr_entity,
      slide.countdown_entity,
      ...slide.calendar_entity,
      ...slide.markers.map((m) => m.entity),
    ];
    for (const other of this._config?.slides ?? []) {
      for (const condition of other.visible) ids.push(condition.entity ?? "");
    }
    return ids.some((id) => id && previous.states[id] !== next.states[id]);
  }

  private _visibilityChanged(previous: HomeAssistant | undefined, next: HomeAssistant): boolean {
    const config = this._config;
    if (!config) return false;
    return config.slides.some((slide) =>
      slide.visible.some(
        (condition) => condition.entity && (!previous || previous.states[condition.entity] !== next.states[condition.entity]),
      ),
    );
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  getCardSize(): number {
    return 4;
  }

  getGridOptions(): Record<string, number> {
    if (this._tiles) {
      const perRow = this._config?.columns || Math.min(this._tiles.length, 2);
      const tileRows = Math.ceil(this._tiles.length / perRow);
      return { columns: 12, rows: 4 * tileRows, min_columns: 6, min_rows: 2 * tileRows };
    }
    return { columns: 6, rows: 4, min_columns: 4, min_rows: 2 };
  }

  /** Next slide, or the first slide of the given kind. Also used by automations via the element. */
  flip(side?: Side): void {
    if (this._tiles) {
      for (const tile of this._tiles) tile.flip(side);
      return;
    }
    if (!this._config || this._editing) return;
    if (side) {
      const target = this._slides().findIndex((slide) => slide.kind === side);
      if (target >= 0 && target !== this._index) this._go(target, target > this._index ? 1 : -1, true);
      return;
    }
    this.goTo("next");
  }

  /** Go to a slide by index (wraps around), or one step with "next" / "prev". */
  goTo(target: number | "next" | "prev"): void {
    const config = this._config;
    if (!config || this._editing || this._tiles) return;
    const total = this._slides().length;
    if (total < 2) return;
    let index: number;
    let dir: 1 | -1 = 1;
    if (target === "next") {
      index = (this._index + 1) % total;
    } else if (target === "prev") {
      index = (this._index - 1 + total) % total;
      dir = -1;
    } else {
      index = ((Math.trunc(target) % total) + total) % total;
      dir = index >= this._index ? 1 : -1;
    }
    if (index === this._index) return;
    this._go(index, dir, true);
    this._restartTimers();
  }

  get slide(): Slide | undefined {
    return this._slide;
  }

  /** The slides currently shown: pages before their `starts` drop out, expired ones when expired_slides is "hide". */
  private _slides(): Slide[] {
    return this._visible;
  }

  private _computeVisible(): Slide[] {
    const config = this._config;
    if (!config) return [];
    const now = new Date();
    const states = this._hass?.states;
    const visible = config.slides.filter(
      (slide) =>
        !(config.expired_slides === "hide" && slide.expires && isExpired(slide.expires, now)) &&
        hasStarted(slide.starts, now) &&
        conditionsHold(slide.visible, states, now),
    );
    // Never hide everything: an all-expired card still shows its first slide.
    return visible.length > 0 ? visible : config.slides.slice(0, 1);
  }

  /** Re-evaluates expiry and visibility conditions; rebuilds the sequence when it changed. */
  private _refreshVisible(): void {
    const config = this._config;
    if (!config || !this._els || this._editing) return;
    const before = this._visible;
    const after = this._computeVisible();
    const same = before.length === after.length && before.every((slide, i) => slide === after[i]);
    if (!same) {
      const current = before[this._index];
      this._visible = after;
      const next = Math.max(0, after.indexOf(current));
      this._index = Math.min(next, after.length - 1);
      this._buildDots();
      this._renderSlide(this._currentFace, this._slide);
      this._afterSlideChange(false);
      return;
    }
    if (this._slide.expires) {
      this._applyExpiry(this._currentFace, this._slide);
    }
  }

  private get _slide(): Slide {
    const slides = this._slides();
    return slides[Math.min(this._index, slides.length - 1)];
  }


  private get _currentFace(): FaceView {
    return this._els!.faces[this._current];
  }

  private _startIndex(): number {
    const config = this._config;
    if (!config) return 0;
    if (config.default_side === "note") {
      const first = this._slides().findIndex((slide) => slide.kind === "note");
      if (first >= 0) return first;
    }
    return 0;
  }

  /** layout: grid — every config entry becomes its own tile, each a complete card of its own. */
  private _buildTiles(raw: PinboardCardConfig): void {
    const config = this._config;
    if (!config) return;
    this._root.innerHTML = `<style>${CARD_STYLES}</style><ha-card class="tiles-card"><div class="tiles-header hidden"></div><div class="tiles"></div></ha-card>`;
    const header = this._root.querySelector<HTMLElement>(".tiles-header");
    const grid = this._root.querySelector<HTMLElement>(".tiles");
    if (!header || !grid) return;
    if (config.title && config.show_title) {
      header.textContent = config.title;
      header.classList.remove("hidden");
    }
    grid.style.setProperty("--pinboard-tile-min", `${TILE_MIN_WIDTH_PX}px`);
    if (config.columns > 0) {
      grid.classList.add("fixed-columns");
      grid.style.setProperty("--pinboard-columns", String(config.columns));
    }
    // Page options belong to the entries; only card options are shared by every tile.
    const shared: Record<string, unknown> = { ...raw };
    for (const key of ["slides", "images", "layout", "columns", ...Object.keys(config.entries[0] ?? {})]) {
      delete shared[key];
    }
    this._tiles = config.entries.map((entry) => {
      const tile = document.createElement(CARD_TYPE) as PinboardCard;
      const page: PageConfig = entry;
      tile.setConfig({
        ...(shared as Partial<PinboardCardConfig>),
        ...page,
        type: raw.type,
        layout: "stack",
      });
      if (this._hass) tile.hass = this._hass;
      grid.append(tile);
      return tile;
    });
  }

  private _build(): void {
    this._root.innerHTML = TEMPLATE;
    const q = <T extends Element>(root: ParentNode, selector: string): T => {
      const el = root.querySelector<T>(selector);
      if (!el) throw new Error(`Pinboard: missing element ${selector}`);
      return el;
    };
    const face = (el: HTMLElement): FaceView => ({
      el,
      img: q(el, "img"),
      placeholder: q(el, ".placeholder"),
      placeholderTitle: q(el, ".placeholder strong"),
      placeholderHelp: q(el, ".placeholder small"),
      placeholderIcon: q(el, ".placeholder ha-icon"),
      titleOverlay: q(el, ".title-overlay"),
      imageTag: q(el, ".image-tag"),
      markers: q(el, ".markers"),
      camera: q(el, ".camera"),
      cameraInput: q(el, ".camera-input"),
      cameraStatus: q(el, ".camera-status"),
      noteLayer: q(el, ".layer-note"),
      noteHeader: q(el, ".note-header"),
      noteTitle: q(el, ".note-header .title"),
      noteTag: q(el, ".note-tag"),
      editButton: q(el, ".edit"),
      noteBody: q(el, ".note-body"),
      noteFooter: q(el, ".note-footer"),
      noteMeta: q(el, ".note-meta"),
      historyButton: q(el, ".history-button"),
      expandButton: q(el, ".expand-button"),
      historyPanel: q(el, ".history-panel"),
      toolbarSlot: q(el, ".md-toolbar-slot"),
      noteEditor: q(el, ".note-editor"),
      textarea: q(el, "textarea"),
      errorText: q(el, ".error-text"),
      counter: q(el, ".counter"),
      saveButton: q(el, ".save"),
      cancelButton: q(el, ".cancel"),
      src: "",
      failed: false,
      resolveToken: 0,
      entityValue: "",
      markerStates: "",
      audioLayer: q(el, ".layer-audio"),
      audioTitle: q(el, ".audio-title"),
      audioTag: q(el, ".audio-tag"),
      audioPlay: q(el, ".audio-play"),
      audioPlayIcon: q(el, ".audio-play ha-icon"),
      audioProgress: q(el, ".audio-progress"),
      audioBar: q(el, ".audio-bar"),
      audioTime: q(el, ".audio-time"),
      audioEmpty: q(el, ".audio-empty"),
      audioEmptyTitle: q(el, ".audio-empty strong"),
      audioEmptyHelp: q(el, ".audio-empty small"),
      audioMeta: q(el, ".audio-meta"),
      record: q(el, ".record"),
      recordStatus: q(el, ".audio-status"),
      audioSrc: "",
      audioFailed: false,
      audioEntityValue: "",
    });
    this._els = {
      card: q(this._root, "ha-card"),
      stage: q(this._root, ".stage"),
      scene: q(this._root, ".scene"),
      faces: [face(q(this._root, ".face-a")), face(q(this._root, ".face-b"))],
      prev: q(this._root, ".nav.prev"),
      next: q(this._root, ".nav.next"),
      dots: q(this._root, ".dots"),
      badge: q(this._root, ".badge"),
      badgeIcon: q(this._root, ".badge ha-icon"),
      badgeLabel: q(this._root, ".badge span"),
      live: q(this._root, ".live"),
    };
    const els = this._els;

    this._gestures = new GestureDetector(els.stage, (kind) => void this._handleGesture(kind), {
      holdDelay: HOLD_DELAY_MS,
      doubleTapWindow: DOUBLE_TAP_WINDOW_MS,
      swipeThreshold: SWIPE_THRESHOLD_PX,
      captureTouch: () => Boolean(this._config?.swipe) && this._slides().length > 1 && !this._editing,
      hasDoubleTap: () => (this._slide?.double_tap_action ?? this._config?.double_tap_action)?.action !== "none",
      enabled: (ev) => this._gestureAllowed(ev),
      onSwipe: (direction) => this._onSwipe(direction),
    });
    els.stage.addEventListener("keydown", this._onStageKeydown);
    els.stage.addEventListener("mouseenter", this._onMouseEnter);
    els.stage.addEventListener("mouseleave", this._onMouseLeave);
    els.prev.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this.goTo("prev");
    });
    els.next.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this.goTo("next");
    });

    for (const view of els.faces) {
      view.img.addEventListener("error", () => this._onImageError(view));
      view.img.addEventListener("load", () => this._onImageLoad(view));
      view.camera.addEventListener("click", (ev) => {
        ev.stopPropagation();
        view.cameraInput.click();
      });
      view.cameraInput.addEventListener("change", () => {
        const file = view.cameraInput.files?.[0];
        view.cameraInput.value = "";
        if (file) void this._uploadPhoto(view, file);
      });
      view.audioPlay.addEventListener("click", (ev) => {
        ev.stopPropagation();
        void this._togglePlay(view);
      });
      view.audioProgress.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._seek(view, ev);
      });
      view.record.addEventListener("click", (ev) => {
        ev.stopPropagation();
        void this._toggleRecord(view);
      });
      view.editButton.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (view === this._currentFace) this._startEdit();
      });
      view.noteEditor.addEventListener("click", (ev) => ev.stopPropagation());
      view.noteEditor.addEventListener("keydown", (ev) => ev.stopPropagation());
      view.textarea.addEventListener("input", () => this._updateCounter());
      view.textarea.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") {
          ev.preventDefault();
          this._cancelEdit();
        } else if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
          ev.preventDefault();
          void this._saveEdit();
        }
      });
      view.cancelButton.addEventListener("click", () => this._cancelEdit());
      view.saveButton.addEventListener("click", () => void this._saveEdit());
      view.historyButton.addEventListener("click", (ev) => {
        ev.stopPropagation();
        void this._toggleHistory(view);
      });
      view.expandButton.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.expand();
      });
      view.noteBody.addEventListener("scroll", () => this._updateScrollState(view), { passive: true });
    }

    this._buildDots();
    this._applyStrings();
  }

  private _buildDots(): void {
    const els = this._els;
    const config = this._config;
    if (!els || !config) return;
    const total = this._slides().length;
    const show = total > 2 && config.show_navigation;
    els.dots.replaceChildren();
    els.dots.classList.toggle("hidden", !show);
    els.prev.classList.toggle("hidden", !show);
    els.next.classList.toggle("hidden", !show);
    els.stage.classList.toggle("with-dots", show);
    if (!show) return;
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.goTo(i);
      });
      els.dots.append(dot);
    }
  }

  private _applyConfig(): void {
    const els = this._els;
    const config = this._config;
    if (!els || !config) return;
    const ratio = parseAspectRatio(config.aspect_ratio);
    els.stage.classList.toggle("natural", ratio === null);
    els.stage.classList.toggle("ratio", ratio !== null);
    if (ratio !== null) {
      els.stage.style.setProperty("--pinboard-aspect", String(ratio));
    } else {
      els.stage.style.removeProperty("--pinboard-aspect");
    }
    this.style.setProperty("--pinboard-fit", config.image_fit);
    els.stage.classList.toggle("hover-flip", config.hover_flip);
    els.stage.classList.toggle("ken-burns", config.ken_burns && !this._motionQuery.matches);
    els.badge.classList.toggle("hidden", !config.show_hint || this._slides().length < 2);
    this._applyMode();
  }

  private _durationMs(): number {
    const config = this._config;
    if (!config) return 0;
    return this._motionQuery.matches ? Math.min(config.duration, 200) : config.duration;
  }

  private _mode(): Transition {
    const config = this._config;
    if (!config) return "flip";
    return this._motionQuery.matches && config.transition !== "none" ? "fade" : config.transition;
  }

  private _applyMode(): void {
    const els = this._els;
    const config = this._config;
    if (!els || !config) return;
    this.style.setProperty("--pinboard-duration", `${this._durationMs()}ms`);
    els.scene.classList.remove("mode-flip", "mode-fade", "mode-slide", "mode-cube", "mode-none");
    els.scene.classList.add(`mode-${this._mode()}`);
    this._resetPositions();
  }

  private _applyStrings(): void {
    const els = this._els;
    if (!els) return;
    const t = (key: string) => translate(this._lang, key);
    for (const view of els.faces) {
      view.editButton.title = t("editNote");
      view.editButton.setAttribute("aria-label", t("editNote"));
      view.historyButton.title = t("history");
      view.historyButton.setAttribute("aria-label", t("history"));
      view.expandButton.title = t("expand");
      view.expandButton.setAttribute("aria-label", t("expand"));
      view.toolbarSlot.replaceChildren(buildToolbar(view.textarea, t));
      view.cancelButton.textContent = t("cancel");
      view.saveButton.textContent = this._saving ? t("saving") : t("save");
    }
    els.prev.title = t("previousPicture");
    els.prev.setAttribute("aria-label", t("previousPicture"));
    els.next.title = t("nextPicture");
    els.next.setAttribute("aria-label", t("nextPicture"));
    if (this._config) {
      this._lastNote = undefined;
      this._renderSlide(this._currentFace, this._slide);
      this._afterSlideChange(false);
    }
  }

  private _rot(): "rotateX" | "rotateY" {
    return this._config?.direction === "vertical" ? "rotateX" : "rotateY";
  }

  private _depth(): number {
    const els = this._els;
    if (!els) return 150;
    const rect = els.stage.getBoundingClientRect();
    const size = this._config?.direction === "vertical" ? rect.height : rect.width;
    return size > 0 ? size / 2 : 150;
  }

  /** Where a face sits for a given angle, per transition mode. */
  private _faceTransform(angle: number): string {
    const mode = this._mode();
    const sign = this._config?.direction === "vertical" ? -1 : 1;
    if (mode === "flip") return `${this._rot()}(${sign * angle}deg)`;
    if (mode === "cube") return `${this._rot()}(${sign * angle}deg) translateZ(${this._depth()}px)`;
    return "";
  }

  private _sceneTransform(angle: number): string {
    const mode = this._mode();
    const sign = this._config?.direction === "vertical" ? -1 : 1;
    if (mode === "flip") return `${this._rot()}(${-sign * angle}deg)`;
    if (mode === "cube") return `translateZ(${-this._depth()}px) ${this._rot()}(${-sign * angle}deg)`;
    return "";
  }

  /** Puts the current face in front without animation and parks the other one. */
  private _resetPositions(): void {
    const els = this._els;
    if (!els) return;
    window.clearTimeout(this._animTimer);
    this._angle = 0;
    this._faceAngle = [0, 0];
    els.scene.classList.add("no-transition");
    els.scene.style.transform = this._sceneTransform(0);
    els.faces.forEach((view, i) => {
      view.el.style.transform = this._faceTransform(0);
      view.el.style.opacity = "";
      const isCurrent = i === this._current;
      view.el.classList.toggle("current", isCurrent);
      view.el.classList.toggle("hidden-face", !isCurrent);
    });
    void els.scene.offsetWidth; // flush so the next change animates
    els.scene.classList.remove("no-transition");
  }

  private _go(index: number, dir: 1 | -1, animate: boolean): void {
    const els = this._els;
    const config = this._config;
    if (!els || !config || this._editing) return;
    const slide = this._slides()[index];
    if (!slide) return;
    const fromIndex = this._current;
    const toIndex: 0 | 1 = fromIndex === 0 ? 1 : 0;
    const from = els.faces[fromIndex];
    const to = els.faces[toIndex];
    const mode = animate ? this._mode() : "none";
    const duration = this._durationMs();

    window.clearTimeout(this._animTimer);
    this._stopAudio();
    this._index = index;
    this._lastNote = undefined;
    this._renderSlide(to, slide);
    to.el.classList.remove("hidden-face");
    to.el.classList.add("current");
    from.el.classList.remove("current");

    const axis = config.direction === "vertical" ? "translateY" : "translateX";
    switch (mode) {
      case "flip":
      case "cube": {
        this._angle += dir * (mode === "flip" ? 180 : 90);
        this._faceAngle[toIndex] = this._angle;
        to.el.style.transform = this._faceTransform(this._angle);
        els.scene.style.transform = this._sceneTransform(this._angle);
        break;
      }
      case "slide": {
        els.scene.classList.add("no-transition");
        to.el.style.transform = `${axis}(${dir * 100}%)`;
        from.el.style.transform = `${axis}(0)`;
        void els.scene.offsetWidth;
        els.scene.classList.remove("no-transition");
        to.el.style.transform = `${axis}(0)`;
        from.el.style.transform = `${axis}(${-dir * 100}%)`;
        break;
      }
      case "fade": {
        els.scene.classList.add("no-transition");
        to.el.style.opacity = "0";
        from.el.style.opacity = "1";
        void els.scene.offsetWidth;
        els.scene.classList.remove("no-transition");
        to.el.style.opacity = "1";
        from.el.style.opacity = "0";
        break;
      }
      default: {
        this._current = toIndex;
        this._resetPositions();
        break;
      }
    }
    this._current = toIndex;
    this._lastNote = slide.kind === "note" ? this._noteSource(slide) : undefined;
    if (mode !== "none") {
      this._animTimer = window.setTimeout(() => {
        from.el.classList.add("hidden-face");
        this._updateScrollState(to);
      }, duration);
    }
    this._afterSlideChange(true);
  }

  /** Dots, badge, aria and events after the visible slide changed. */
  private _afterSlideChange(emit: boolean): void {
    const els = this._els;
    const config = this._config;
    if (!els || !config) return;
    const slide = this._slide;
    const total = this._slides().length;
    els.stage.classList.toggle("kind-note", slide.kind !== "image");
    Array.from(els.dots.children).forEach((dot, i) => dot.classList.toggle("active", i === this._index));

    const next = this._slides()[(this._index + 1) % total];
    const t = (key: string, vars?: Record<string, string | number>) => translate(this._lang, key, vars);
    if (next && total > 1) {
      els.badgeIcon.setAttribute(
        "icon",
        next.kind === "note" ? "mdi:note-text-outline" : next.kind === "audio" ? "mdi:microphone-outline" : "mdi:image-outline",
      );
      els.badgeLabel.textContent = t(next.kind === "note" ? "note" : next.kind === "audio" ? "audio" : "photo");
    }
    const parts: string[] = [];
    const title = slide.title || config.title;
    if (title) parts.push(title);
    if (total > 1) parts.push(t("slide", { index: this._index + 1, total }));
    if (next && total > 1) parts.push(t(next.kind === "note" ? "showNote" : next.kind === "audio" ? "showAudio" : "showPhoto"));
    els.stage.setAttribute("aria-label", parts.join(" – "));
    // Automatic paging stays silent: announcing every timer tick would talk over everything else.
    if (emit && total > 1 && !this._autoStepping) {
      els.live.textContent = [title, t("slide", { index: this._index + 1, total })].filter(Boolean).join(" – ");
    }
    els.stage.setAttribute("aria-pressed", String(slide.kind === "note"));

    this._updateScrollState(this._currentFace);
    if (emit) {
      const detail = { index: this._index, kind: slide.kind, side: slide.kind };
      this.dispatchEvent(new CustomEvent("pinboard-slide", { detail, bubbles: true, composed: true }));
      this.dispatchEvent(new CustomEvent("pinboard-flip", { detail, bubbles: true, composed: true }));
    }
  }

  private _onSwipe(direction: SwipeDirection): void {
    if (!this._config?.swipe || this._slides().length < 2 || this._editing) return;
    this.goTo(direction === "left" ? "next" : "prev");
  }

  private _renderSlide(view: FaceView, slide: Slide): void {
    const config = this._config;
    if (!config) return;
    view.el.classList.toggle("kind-image", slide.kind === "image");
    view.el.classList.toggle("kind-note", slide.kind === "note");
    view.el.classList.toggle("kind-audio", slide.kind === "audio");
    const title = slide.title || config.title;
    if (slide.kind === "audio") {
      view.audioTitle.textContent = title || translate(this._lang, "audio");
      this._applyNoteColor(view, slide);
      this._applyAudio(view, slide);
      view.record.classList.toggle("hidden", !this._recordAllowed(slide));
      view.record.title = translate(this._lang, "record");
      view.record.setAttribute("aria-label", translate(this._lang, "record"));
      this._renderAudioMeta(view, slide);
    } else if (slide.kind === "image") {
      view.titleOverlay.textContent = title;
      view.titleOverlay.classList.toggle("hidden", !(config.show_title && title));
      this._applyImage(view, slide);
      this._renderMarkers(view, slide);
      view.camera.classList.toggle("hidden", !this._cameraAllowed(slide));
      view.camera.title = translate(this._lang, "takePhoto");
      view.camera.setAttribute("aria-label", translate(this._lang, "takePhoto"));
    } else {
      this._applyNoteTitle(view, slide);
      this._applyNoteColor(view, slide);
      this._ensureTemplate(slide);
      this._ensureTodo(slide);
      this._ensureCalendar(slide);
      const source = this._noteSource(slide);
      if (view === this._currentFace) this._lastNote = source;
      view.editButton.classList.toggle("hidden", !source.editable);
      this._closeHistory(view);
      view.historyButton.classList.toggle("hidden", !this._historyAllowed(source));
      this._renderNote(view, source);
      this._renderMetaFor(view, source);
    }
    this._applyExpiry(view, slide);
  }

  private _historyAllowed(source: NoteSource): boolean {
    return Boolean(this._config?.show_history) && Boolean(source.entityId) && !source.todo && Boolean(this._hass);
  }

  private _closeHistory(view: FaceView): void {
    view.historyPanel.classList.add("hidden");
    view.historyPanel.replaceChildren();
    view.noteBody.style.display = "";
    view.historyButton.classList.remove("active");
  }

  /** The last changes of the note entity from Home Assistant's logbook, with the person who made them. */
  private async _toggleHistory(view: FaceView): Promise<void> {
    const hass = this._hass;
    const source = this._lastNote ?? this._noteSource(this._slide);
    if (!hass || !source.entityId || this._editing) return;
    if (!view.historyPanel.classList.contains("hidden")) {
      this._closeHistory(view);
      return;
    }
    const t = (key: string) => translate(this._lang, key);
    view.noteBody.style.display = "none";
    view.historyPanel.classList.remove("hidden");
    view.historyButton.classList.add("active");
    view.historyPanel.textContent = t("historyLoading");
    const start = new Date(Date.now() - HISTORY_DAYS * 24 * 3600 * 1000).toISOString();
    let entries: LogbookEntry[] = [];
    try {
      const result = await hass.callWS<LogbookEntry[]>({ type: "logbook/get_events", start_time: start, entity_ids: [source.entityId] });
      entries = Array.isArray(result) ? result : [];
    } catch (err) {
      console.warn("Pinboard: could not load the history", err);
    }
    if (view.historyPanel.classList.contains("hidden")) return;
    const people = new Map<string, string>();
    for (const entity of Object.values(hass.states)) {
      if (entity.entity_id.startsWith("person.") && typeof entity.attributes.user_id === "string") {
        people.set(entity.attributes.user_id, (entity.attributes.friendly_name as string | undefined) ?? entity.entity_id);
      }
    }
    const rows = entries
      .filter((entry) => entry.entity_id === source.entityId && typeof entry.state === "string" && entry.state !== "unknown")
      .sort((a, b) => b.when - a.when)
      .filter((entry, index, all) => index === 0 || entry.state !== all[index - 1].state)
      .slice(0, HISTORY_ROWS);
    view.historyPanel.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.textContent = t("historyEmpty");
      view.historyPanel.append(empty);
      return;
    }
    for (const entry of rows) {
      const row = document.createElement("div");
      row.className = "history-row";
      const meta = document.createElement("div");
      meta.className = "history-meta";
      const who = entry.context_user_id ? (people.get(entry.context_user_id) ?? entry.context_user_id) : t("historyUnknownUser");
      meta.textContent = `${formatRelativeTime(new Date(entry.when * 1000), this._lang)} · ${who}`;
      const text = document.createElement("div");
      text.className = "history-text";
      text.textContent = entry.state ?? "";
      row.append(meta, text);
      view.historyPanel.append(row);
    }
  }

  private _applyNoteTitle(view: FaceView, slide: Slide): void {
    const title = slide.title || this._config?.title || "";
    // A page about one list, calendar or date is named after its entity when it has no title of its own.
    const named = slide.todo_entity || (slide.calendar_entity.length === 1 ? slide.calendar_entity[0] : "") || slide.countdown_entity;
    const listName = named ? (this._hass?.states[named]?.attributes.friendly_name as string | undefined) : undefined;
    view.noteTitle.textContent = title || listName || translate(this._lang, "note");
    view.noteHeader.classList.toggle("no-title", !title && !listName);
  }

  private _applyNoteColor(view: FaceView, slide: Slide): void {
    const config = this._config;
    const dark = this._dark;
    const color = resolveNoteColor(slide.color, dark);
    const sticky = config?.note_style === "sticky";
    view.el.classList.toggle("sticky", sticky);
    const paper = sticky ? resolveNoteColor(config?.sticky_color ?? "", dark) : null;
    const text = resolveTextColor(slide.text_color, color ?? paper ?? (sticky ? (dark ? STICKY_COLOR.dark : STICKY_COLOR.light) : null));
    const background = color ?? paper;
    if (background) {
      view.el.style.setProperty("--pinboard-note-background", background);
    } else {
      view.el.style.removeProperty("--pinboard-note-background");
    }
    view.el.classList.toggle("tinted", Boolean(color));
    if (text) {
      view.el.style.setProperty("--pinboard-note-text", text);
    } else {
      view.el.style.removeProperty("--pinboard-note-text");
    }
    view.el.classList.toggle("custom-text", Boolean(slide.text_color.trim()));
  }

  private _applyExpiry(view: FaceView, slide: Slide): void {
    const expired = Boolean(slide.expires) && isExpired(slide.expires);
    const dim = expired && this._config?.expired_slides !== "hide";
    view.el.classList.toggle("expired", dim);
    const label = dim ? translate(this._lang, "expired") : "";
    view.noteTag.textContent = label;
    view.noteTag.classList.toggle("hidden", !dim);
    view.audioTag.textContent = label;
    view.audioTag.classList.toggle("hidden", !dim);
    view.imageTag.textContent = label;
    view.imageTag.classList.toggle("hidden", !dim);
  }

  /** Notes with {{ }} or {% %} are rendered by Home Assistant and follow state changes. */
  private _ensureTemplate(slide: Slide): void {
    const raw = this._rawNoteText(slide);
    if (!hasTemplate(raw) || !this._hass?.connection) {
      if (this._templateText !== undefined) this._unsubscribeTemplate();
      return;
    }
    if (raw === this._templateText) return;
    this._unsubscribeTemplate();
    this._templateText = raw;
    this._templateResult = undefined;
    this._templateError = "";
    const connection = this._hass.connection;
    this._templateUnsub = connection.subscribeMessage<{ result?: unknown; error?: string }>(
      (message) => {
        if (this._templateText !== raw) return;
        if (message.error !== undefined) {
          this._templateError = String(message.error);
        } else {
          this._templateError = "";
          this._templateResult = typeof message.result === "string" ? message.result : JSON.stringify(message.result);
        }
        this._lastNote = undefined;
        this._applyHass();
      },
      { type: "render_template", template: raw, timeout: 3, report_errors: true },
    );
    this._templateUnsub.catch(() => {
      if (this._templateText !== raw) return;
      this._templateError = "subscribe failed";
      this._lastNote = undefined;
      this._applyHass();
    });
  }

  private _unsubscribeTemplate(): void {
    const pending = this._templateUnsub;
    this._templateUnsub = undefined;
    this._templateText = undefined;
    this._templateResult = undefined;
    this._templateError = "";
    if (pending) {
      pending.then((unsub) => unsub()).catch(() => undefined);
    }
  }

  private _rawNoteText(slide: Slide): string {
    if (!slide.note_entity) return slide.note;
    const entity = this._hass?.states[slide.note_entity];
    if (!entity) return "";
    if (slide.note_attribute) {
      const raw = entity.attributes[slide.note_attribute];
      return raw === undefined || raw === null ? "" : typeof raw === "string" ? raw : JSON.stringify(raw);
    }
    return entity.state === "unknown" || entity.state === "unavailable" ? "" : entity.state;
  }

  /** The picture address an entity provides: entity_picture, or the state of an input_text / text. */
  private _imageSourceFromEntity(slide: Slide): string | undefined {
    if (!slide.image_entity || !this._hass) return undefined;
    const entity = this._hass.states[slide.image_entity];
    if (!entity) return undefined;
    const domain = slide.image_entity.split(".")[0];
    if (IMAGE_URL_ENTITY_DOMAINS.includes(domain)) {
      const value = entity.state.trim();
      return value && value !== "unknown" && value !== "unavailable" ? value : undefined;
    }
    const picture = entity.attributes.entity_picture;
    if (typeof picture !== "string" || !picture) return undefined;
    if (domain === "image" || domain === "camera") {
      const join = picture.includes("?") ? "&" : "?";
      return `${picture}${join}state=${encodeURIComponent(entity.state)}`;
    }
    return picture;
  }

  private _cameraAllowed(slide: Slide): boolean {
    if (!this._config?.show_camera || !slide.image_entity || !this._hass) return false;
    return IMAGE_URL_ENTITY_DOMAINS.includes(slide.image_entity.split(".")[0]);
  }

  private _applyImage(view: FaceView, slide: Slide): void {
    const token = ++view.resolveToken;
    this._mediaPending = false;
    const image = slide.image_entity ? this._imageSourceFromEntity(slide) : slide.image;
    if (!image) {
      this._setImage(view, "", false);
      return;
    }
    const mediaId = typeof image === "string" ? (isMediaSourceId(image) ? image : undefined) : image.media_content_id;
    if (!mediaId) {
      this._setImage(view, image as string, false);
      return;
    }
    const cached = this._resolved.get(mediaId);
    if (cached && !cached.failed && cached.expiresAt > Date.now()) {
      this._setImage(view, cached.url, false);
      this._scheduleRefresh(cached.expiresAt);
      return;
    }
    if (!this._hass) {
      this._mediaPending = true;
      this._setImage(view, "", false);
      return;
    }
    void this._hass
      .callWS<ResolvedMedia>({
        type: "media_source/resolve_media",
        media_content_id: mediaId,
        expires: MEDIA_EXPIRES_SECONDS,
      })
      .then((result) => {
        const expiresAt = Date.now() + MEDIA_REFRESH_MS;
        this._resolved.set(mediaId, { url: result.url, failed: false, expiresAt });
        if (token !== view.resolveToken) return;
        this._setImage(view, result.url, false);
        this._scheduleRefresh(expiresAt);
      })
      .catch(() => {
        this._resolved.set(mediaId, { url: "", failed: true, expiresAt: 0 });
        if (token !== view.resolveToken) return;
        this._setImage(view, "", true);
      });
  }

  private _scheduleRefresh(expiresAt: number): void {
    window.clearTimeout(this._refreshTimer);
    const delay = Math.max(1000, expiresAt - Date.now());
    this._refreshTimer = window.setTimeout(() => {
      if (this._els && this._slide.kind === "image") this._applyImage(this._currentFace, this._slide);
    }, delay);
  }

  private _setImage(view: FaceView, src: string, failed: boolean): void {
    if (src === view.src && failed === view.failed) {
      this._updatePlaceholder(view);
      return;
    }
    view.src = src;
    view.failed = failed;
    if (src) {
      view.img.src = src;
    } else {
      view.img.removeAttribute("src");
    }
    this._updatePlaceholder(view);
  }

  private _updatePlaceholder(view: FaceView): void {
    const hasImage = Boolean(view.src) && !view.failed;
    view.placeholder.classList.toggle("hidden", hasImage);
    view.img.classList.toggle("hidden", !hasImage);
    const t = (key: string) => translate(this._lang, key);
    if (view.failed) {
      view.placeholderIcon.setAttribute("icon", "mdi:image-broken-variant");
      view.placeholderTitle.textContent = t("imageError");
      view.placeholderHelp.textContent = "";
    } else {
      view.placeholderIcon.setAttribute("icon", "mdi:image-plus-outline");
      view.placeholderTitle.textContent = t("noImage");
      view.placeholderHelp.textContent = t("noImageHelp");
    }
  }

  private _onImageError(view: FaceView): void {
    if (!view.img.getAttribute("src")) return;
    view.failed = true;
    this._updatePlaceholder(view);
  }

  private _onImageLoad(view: FaceView): void {
    view.failed = false;
    this._updatePlaceholder(view);
    this._updateDepth();
  }

  private _renderMarkers(view: FaceView, slide: Slide): void {
    view.markers.replaceChildren();
    view.markerStates = slide.markers
      .map((m) => (m.entity ? this._hass?.states[m.entity]?.state ?? "" : ""))
      .join("|");
    slide.markers.forEach((marker, index) => {
      const pin = document.createElement("div");
      pin.className = "marker";
      pin.style.left = `${marker.x}%`;
      pin.style.top = `${marker.y}%`;
      if (marker.y < 22) pin.classList.add("below");
      if (marker.x > 70) pin.classList.add("align-right");
      else if (marker.x < 30) pin.classList.add("align-left");

      const button = document.createElement("button");
      button.type = "button";
      button.className = "pin";
      if (marker.icon) {
        const icon = document.createElement("ha-icon");
        icon.setAttribute("icon", marker.icon);
        button.append(icon);
      } else {
        button.textContent = String(index + 1);
      }
      const entity = marker.entity ? this._hass?.states[marker.entity] : undefined;
      const parts: string[] = [];
      if (marker.label) parts.push(marker.label);
      if (marker.entity) {
        const name = (entity?.attributes.friendly_name as string | undefined) ?? marker.entity;
        const unit = (entity?.attributes.unit_of_measurement as string | undefined) ?? "";
        parts.push(entity ? `${marker.label ? "" : `${name}: `}${entity.state}${unit ? ` ${unit}` : ""}` : name);
      }
      const text = parts.join(" · ");
      button.setAttribute("aria-label", text || `${index + 1}`);
      button.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const open = pin.classList.contains("open");
        view.markers.querySelectorAll(".marker.open").forEach((el) => el.classList.remove("open"));
        if (!open && text) pin.classList.add("open");
      });
      pin.append(button);
      if (text) {
        const bubble = document.createElement("button");
        bubble.type = "button";
        bubble.className = "marker-label";
        bubble.textContent = text;
        bubble.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (marker.entity) {
            this.dispatchEvent(
              new CustomEvent("hass-more-info", { detail: { entityId: marker.entity }, bubbles: true, composed: true }),
            );
          } else {
            pin.classList.remove("open");
          }
        });
        pin.append(bubble);
      }
      view.markers.append(pin);
    });
  }

  /** Takes or picks a photo, uploads it and stores its address in the slide's input_text. */
  private async _uploadPhoto(view: FaceView, file: File): Promise<void> {
    const config = this._config;
    const slide = this._slide;
    const hass = this._hass;
    if (!config || !hass || !this._cameraAllowed(slide)) return;
    const t = (key: string) => translate(this._lang, key);
    view.cameraStatus.textContent = t("uploading");
    view.cameraStatus.classList.remove("hidden", "error");
    view.camera.disabled = true;
    try {
      const value = await uploadPicture(hass, file, {
        target: config.upload_target,
        folder: config.upload_folder,
        maxSize: config.upload_max_size,
        cropAspect: config.upload_crop ? (parseAspectRatio(config.aspect_ratio) ?? undefined) : undefined,
      });
      const domain = slide.image_entity.split(".")[0];
      await hass.callService(domain, "set_value", { entity_id: slide.image_entity, value });
      view.cameraStatus.classList.add("hidden");
    } catch (err) {
      const code = err instanceof UploadError ? err.code : "network";
      const message =
        code === "too_large" ? t("uploadTooLarge") : code === "forbidden" ? t("uploadForbidden") : (err as Error)?.message ?? "";
      view.cameraStatus.textContent = `${t("uploadFailed")}${message ? `: ${message}` : ""}`;
      view.cameraStatus.classList.add("error");
      this._hideLater(() => view.cameraStatus.classList.add("hidden"), 6000);
    } finally {
      view.camera.disabled = false;
    }
  }

  private _audioSourceFromEntity(slide: Slide): string | undefined {
    if (!slide.audio_entity || !this._hass) return undefined;
    const entity = this._hass.states[slide.audio_entity];
    if (!entity) return undefined;
    const value = entity.state.trim();
    return value && value !== "unknown" && value !== "unavailable" ? value : undefined;
  }

  private _recordAllowed(slide: Slide): boolean {
    if (!this._config?.show_record || !slide.audio_entity || !this._hass) return false;
    return IMAGE_URL_ENTITY_DOMAINS.includes(slide.audio_entity.split(".")[0]);
  }

  private _applyAudio(view: FaceView, slide: Slide): void {
    const token = ++view.resolveToken;
    const source = slide.audio_entity ? this._audioSourceFromEntity(slide) : slide.audio;
    if (!source) {
      this._setAudio(view, "", false);
      return;
    }
    const mediaId = typeof source === "string" ? (isMediaSourceId(source) ? source : undefined) : source.media_content_id;
    if (!mediaId) {
      this._setAudio(view, source as string, false);
      return;
    }
    const cached = this._resolved.get(mediaId);
    if (cached && !cached.failed && cached.expiresAt > Date.now()) {
      this._setAudio(view, cached.url, false);
      return;
    }
    if (!this._hass) {
      this._setAudio(view, "", false);
      return;
    }
    void this._hass
      .callWS<ResolvedMedia>({ type: "media_source/resolve_media", media_content_id: mediaId, expires: MEDIA_EXPIRES_SECONDS })
      .then((result) => {
        this._resolved.set(mediaId, { url: result.url, failed: false, expiresAt: Date.now() + MEDIA_REFRESH_MS });
        if (token !== view.resolveToken) return;
        this._setAudio(view, result.url, false);
      })
      .catch(() => {
        if (token !== view.resolveToken) return;
        this._setAudio(view, "", true);
      });
  }

  private _setAudio(view: FaceView, src: string, failed: boolean): void {
    if (this._audioFace === view && this._audio && src !== view.audioSrc) this._stopAudio();
    view.audioSrc = src;
    view.audioFailed = failed;
    const t = (key: string) => translate(this._lang, key);
    const has = Boolean(src) && !failed;
    view.audioEmpty.classList.toggle("hidden", has);
    view.audioPlay.classList.toggle("hidden", !has);
    view.audioProgress.classList.toggle("hidden", !has);
    view.audioTime.classList.toggle("hidden", !has);
    view.audioEmptyTitle.textContent = failed ? t("audioError") : t("noAudio");
    view.audioEmptyHelp.textContent = failed ? "" : t("noAudioHelp");
    view.audioBar.style.width = "0%";
    view.audioTime.textContent = "0:00";
    view.audioPlayIcon.setAttribute("icon", "mdi:play");
  }

  private _renderAudioMeta(view: FaceView, slide: Slide): void {
    view.audioMeta.textContent = "";
    if (!slide.audio_entity || !this._config?.show_updated) return;
    const entity = this._hass?.states[slide.audio_entity];
    if (entity?.last_changed) {
      view.audioMeta.textContent = translate(this._lang, "updated", {
        time: formatRelativeTime(new Date(entity.last_changed), this._lang),
      });
    }
  }

  private _ensureAudio(): HTMLAudioElement {
    if (this._audio) return this._audio;
    const audio = new Audio();
    audio.preload = "metadata";
    audio.addEventListener("timeupdate", () => this._updateAudioTime());
    audio.addEventListener("durationchange", () => this._updateAudioTime());
    audio.addEventListener("ended", () => {
      this._audioFace?.audioPlayIcon.setAttribute("icon", "mdi:play");
      this._updateAudioTime();
    });
    audio.addEventListener("pause", () => this._audioFace?.audioPlayIcon.setAttribute("icon", "mdi:play"));
    audio.addEventListener("play", () => this._audioFace?.audioPlayIcon.setAttribute("icon", "mdi:pause"));
    audio.addEventListener("error", () => {
      if (this._audioFace) this._setAudio(this._audioFace, this._audioFace.audioSrc, true);
    });
    this._audio = audio;
    return audio;
  }

  private async _togglePlay(view: FaceView): Promise<void> {
    if (!view.audioSrc) return;
    const audio = this._ensureAudio();
    if (this._audioFace !== view || audio.getAttribute("src") !== view.audioSrc) {
      audio.pause();
      this._audioFace = view;
      audio.setAttribute("src", view.audioSrc);
      audio.load();
    }
    try {
      if (audio.paused) await audio.play();
      else audio.pause();
    } catch (err) {
      console.warn("Pinboard: playback failed", err);
    }
  }

  private _seek(view: FaceView, ev: MouseEvent): void {
    const audio = this._audio;
    if (!audio || this._audioFace !== view || !Number.isFinite(audio.duration)) return;
    const rect = view.audioProgress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
    this._updateAudioTime();
  }

  private _updateAudioTime(): void {
    const audio = this._audio;
    const view = this._audioFace;
    if (!audio || !view) return;
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const ratio = duration > 0 ? audio.currentTime / duration : 0;
    view.audioBar.style.width = `${Math.round(ratio * 1000) / 10}%`;
    view.audioTime.textContent = duration > 0 ? `${formatSeconds(audio.currentTime)} / ${formatSeconds(duration)}` : formatSeconds(audio.currentTime);
  }

  private _stopAudio(): void {
    const audio = this._audio;
    if (!audio) return;
    audio.pause();
    if (this._audioFace) {
      this._audioFace.audioPlayIcon.setAttribute("icon", "mdi:play");
      this._audioFace.audioBar.style.width = "0%";
    }
    try {
      audio.currentTime = 0;
    } catch {
      /* not seekable yet */
    }
  }

  /** Records a memo with the microphone, uploads it to the media folder and stores it in the audio entity. */
  private async _toggleRecord(view: FaceView): Promise<void> {
    if (this._recorder) {
      this._stopRecording(false);
      return;
    }
    const slide = this._slide;
    const hass = this._hass;
    const config = this._config;
    if (!config || !hass || !this._recordAllowed(slide)) return;
    const t = (key: string, vars?: Record<string, string | number>) => translate(this._lang, key, vars);
    const showStatus = (text: string, error = false) => {
      view.recordStatus.textContent = text;
      view.recordStatus.classList.toggle("error", error);
      view.recordStatus.classList.remove("hidden");
    };
    const Recorder = (window as unknown as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
    if (!Recorder || !navigator.mediaDevices?.getUserMedia) {
      showStatus(t("micUnsupported"), true);
      this._hideLater(() => view.recordStatus.classList.add("hidden"), 5000);
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      showStatus(t("micDenied"), true);
      this._hideLater(() => view.recordStatus.classList.add("hidden"), 5000);
      return;
    }
    this._stopAudio();
    const type = preferredAudioType();
    const recorder = type ? new Recorder(stream, { mimeType: type }) : new Recorder(stream);
    const chunks: Blob[] = [];
    recorder.addEventListener("dataavailable", (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    });
    recorder.addEventListener("stop", () => {
      stream.getTracks().forEach((track) => track.stop());
      window.clearInterval(this._recordTimer);
      this._recordTimer = undefined;
      this._recorder = undefined;
      this._recordStream = undefined;
      view.record.classList.remove("active");
      view.record.title = t("record");
      if (!chunks.length) {
        view.recordStatus.classList.add("hidden");
        return;
      }
      const blob = new Blob(chunks, { type: recorder.mimeType || type || "audio/webm" });
      showStatus(t("uploading"));
      view.record.disabled = true;
      void uploadAudio(hass, blob, config.upload_folder, `memo-${Date.now()}`)
        .then(async (value) => {
          const domain = slide.audio_entity.split(".")[0];
          await hass.callService(domain, "set_value", { entity_id: slide.audio_entity, value });
          view.recordStatus.classList.add("hidden");
        })
        .catch((err: unknown) => {
          const code = err instanceof UploadError ? err.code : "network";
          const message =
            code === "too_large" ? t("uploadTooLarge") : code === "forbidden" ? t("uploadForbidden") : (err as Error)?.message ?? "";
          showStatus(`${t("uploadFailed")}${message ? `: ${message}` : ""}`, true);
          this._hideLater(() => view.recordStatus.classList.add("hidden"), 6000);
        })
        .finally(() => {
          view.record.disabled = false;
        });
    });
    this._recorder = recorder;
    this._recordStream = stream;
    this._recordStart = Date.now();
    recorder.start();
    view.record.classList.add("active");
    view.record.title = t("stopRecording");
    showStatus(t("recording", { seconds: 0 }));
    this._recordTimer = window.setInterval(() => {
      const seconds = Math.round((Date.now() - this._recordStart) / 1000);
      showStatus(t("recording", { seconds }));
      if (seconds >= MAX_RECORDING_SECONDS) this._stopRecording(false);
    }, 500);
  }

  private _stopRecording(discard: boolean): void {
    const recorder = this._recorder;
    if (!recorder) return;
    if (discard) {
      this._recorder = undefined;
      window.clearInterval(this._recordTimer);
      this._recordStream?.getTracks().forEach((track) => track.stop());
      this._recordStream = undefined;
      return;
    }
    if (recorder.state !== "inactive") recorder.stop();
  }

  /** The QR content of a page: the entity's state when qr_entity is set, otherwise the configured text. */
  private _qrContent(slide: Slide): string {
    if (slide.qr_entity) {
      const entity = this._hass?.states[slide.qr_entity];
      if (!entity || entity.state === "unknown" || entity.state === "unavailable") return "";
      return entity.state;
    }
    return slide.qr;
  }

  private _qrElement(text: string): HTMLElement {
    const box = document.createElement("div");
    box.className = "qr";
    const modules = qrModules(text);
    if (!modules) {
      box.classList.add("qr-error");
      box.textContent = translate(this._lang, "qrInvalid");
      return box;
    }
    const svg = qrSvg(modules);
    svg.setAttribute("aria-label", text);
    box.append(svg);
    return box;
  }

  private _noteSource(slide: Slide): NoteSource {
    const config = this._config;
    const empty: NoteSource = {
      text: "",
      raw: "",
      templated: false,
      todo: "",
      editable: false,
      error: "",
      max: null,
      domain: "",
      changed: "",
      entityId: "",
      qr: this._qrContent(slide),
      calendar: slide.calendar_entity,
      calendarFound: this._hass ? slide.calendar_entity.map((id) => (this._hass?.states[id] ? "1" : "0")).join("") : "",
      calendarDays: slide.calendar_days,
      countdown: this._countdownTarget(slide),
      countdownSet: hasCountdown(slide),
      countdownYearly: slide.countdown_repeat === "yearly",
      suggestions: slide.todo_suggestions,
    };
    if (!config) return empty;
    if (slide.todo_entity) {
      const list = this._hass?.states[slide.todo_entity];
      return {
        ...empty,
        text: slide.note,
        raw: slide.note,
        todo: slide.todo_entity,
        entityId: slide.todo_entity,
        changed: config.show_updated ? list?.last_changed ?? "" : "",
        error: this._hass && !list ? translate(this._lang, "todoMissing", { entity: slide.todo_entity }) : "",
      };
    }
    if (!slide.note_entity) {
      return this._withTemplate({ ...empty, text: slide.note, raw: slide.note });
    }
    const entity: HassEntity | undefined = this._hass?.states[slide.note_entity];
    if (!entity) {
      return {
        ...empty,
        entityId: slide.note_entity,
        error: this._hass ? translate(this._lang, "entityMissing", { entity: slide.note_entity }) : "",
      };
    }
    const domain = slide.note_entity.split(".")[0];
    const attr = slide.note_attribute;
    let text: string;
    if (attr) {
      const raw = entity.attributes[attr];
      text = raw === undefined || raw === null ? "" : typeof raw === "string" ? raw : JSON.stringify(raw);
    } else {
      text = entity.state === "unknown" || entity.state === "unavailable" ? "" : entity.state;
    }
    const max = typeof entity.attributes.max === "number" ? entity.attributes.max : null;
    return this._withTemplate({
      ...empty,
      text,
      raw: text,
      templated: false,
      todo: "",
      editable: !attr && NOTE_ENTITY_DOMAINS.includes(domain),
      error: "",
      max,
      domain,
      changed: config.show_updated ? entity.last_changed ?? "" : "",
      entityId: slide.note_entity,
    });
  }

  private _withTemplate(source: NoteSource): NoteSource {
    if (!hasTemplate(source.raw)) return source;
    if (this._templateText === source.raw) {
      if (this._templateError) {
        return { ...source, templated: true, error: `${translate(this._lang, "templateError")}: ${this._templateError}` };
      }
      if (this._templateResult !== undefined) {
        return { ...source, templated: true, text: this._templateResult };
      }
    }
    return { ...source, templated: true };
  }

  /** Reacts to state changes for the slide currently shown. */
  private _applyHass(): void {
    const els = this._els;
    if (!els || !this._config) return;
    const slide = this._slide;
    const view = this._currentFace;
    if (slide.kind === "audio") {
      if (slide.audio_entity) {
        const value = this._audioSourceFromEntity(slide) ?? "";
        if (value !== view.audioEntityValue) {
          view.audioEntityValue = value;
          this._applyAudio(view, slide);
        }
        view.record.classList.toggle("hidden", !this._recordAllowed(slide));
        this._renderAudioMeta(view, slide);
      }
      return;
    }
    if (slide.kind === "image") {
      if (slide.image_entity) {
        const value = this._imageSourceFromEntity(slide) ?? "";
        if (value !== view.entityValue) {
          view.entityValue = value;
          this._applyImage(view, slide);
        }
        view.camera.classList.toggle("hidden", !this._cameraAllowed(slide));
      }
      if (slide.markers.some((marker) => marker.entity)) {
        const key = slide.markers.map((m) => (m.entity ? this._hass?.states[m.entity]?.state ?? "" : "")).join("|");
        if (key !== view.markerStates) this._renderMarkers(view, slide);
      }
      return;
    }
    this._ensureTemplate(slide);
    this._ensureTodo(slide);
    if (slide.calendar_entity.length) {
      // A calendar's state and next-event attributes change when an event starts, ends or is added.
      const states = JSON.stringify(slide.calendar_entity.map((id) => this._hass?.states[id] ?? null));
      const known = this._calendars.get(this._calendarKeyOf(this._calendarIds(slide), slide.calendar_days));
      const changed = Boolean(known?.states) && states !== known?.states;
      this._ensureCalendar(slide, changed);
      const state = this._calendars.get(this._calendarKeyOf(this._calendarIds(slide), slide.calendar_days));
      if (state) state.states = states;
    }
    if (slide.todo_entity || slide.calendar_entity.length || slide.countdown_entity) this._applyNoteTitle(view, slide);
    const source = this._noteSource(slide);
    const last = this._lastNote;
    if (
      last &&
      last.text === source.text &&
      last.raw === source.raw &&
      last.editable === source.editable &&
      last.error === source.error &&
      last.max === source.max &&
      last.changed === source.changed &&
      last.entityId === source.entityId &&
      last.qr === source.qr &&
      last.countdown === source.countdown &&
      last.calendar.join() === source.calendar.join() &&
      last.calendarFound === source.calendarFound &&
      (!source.todo || last.todo === source.todo)
    ) {
      return;
    }
    this._lastNote = source;
    view.editButton.classList.toggle("hidden", !source.editable || this._editing);
    if (!this._editing) {
      this._renderNote(view, source);
    }
    this._renderMetaFor(view, source);
    requestAnimationFrame(() => this._updateScrollState(view));
  }

  private _renderMeta(): void {
    if (!this._els || !this._lastNote || this._slide.kind !== "note") return;
    this._renderMetaFor(this._currentFace, this._lastNote);
  }

  private _renderMetaFor(view: FaceView, source: NoteSource): void {
    view.noteMeta.textContent = "";
    if (this._editing) return;
    const parts: string[] = [];
    if (source.changed) {
      parts.push(translate(this._lang, "updated", { time: formatRelativeTime(new Date(source.changed), this._lang) }));
    }
    const slide = this._slide;
    if (slide?.expires && !isExpired(slide.expires)) {
      const date = parseExpiry(slide.expires);
      if (date) {
        const formatted = new Intl.DateTimeFormat(this._lang, { day: "numeric", month: "short" }).format(date);
        parts.push(translate(this._lang, "expiresOn", { date: formatted }));
      }
    }
    view.noteMeta.textContent = parts.join(" · ");
  }

  private _updateScrollState(view: FaceView): void {
    const body = view.noteBody;
    const scrollable = body.scrollHeight > body.clientHeight + 1;
    const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
    view.noteLayer.classList.toggle("scrollable", scrollable);
    view.noteLayer.classList.toggle("at-end", atEnd);
    const small = (this._els?.stage.clientHeight ?? 0) < 170;
    view.expandButton.classList.toggle("hidden", !this._expandAllowed() || !(scrollable || small));
  }

  private _expandAllowed(): boolean {
    return Boolean(this._config?.show_expand) && !this.hasAttribute("expanded") && !this._tiles;
  }

  /** Shows a slide without animation; used by the enlarged view to start where the card is. */
  jumpTo(index: number): void {
    if (!this._config || this._tiles) return;
    const total = this._slides().length;
    if (!total) return;
    const target = ((Math.trunc(index) % total) + total) % total;
    if (target === this._index) return;
    this._go(target, 1, false);
  }

  /** Opens the card in a popup at full size, starting on the page currently shown. */
  expand(): void {
    const raw = this._rawConfig;
    if (!raw || !this._expandAllowed()) return;
    this._closeExpanded();
    const t = (key: string) => translate(this._lang, key);
    const dialog = document.createElement("dialog");
    dialog.className = "expand-dialog";
    const header = document.createElement("div");
    header.className = "expand-header";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = this._slide?.title || this._config?.title || "";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "icon-button";
    close.title = t("close");
    close.setAttribute("aria-label", t("close"));
    close.innerHTML = `<ha-icon icon="mdi:close"></ha-icon>`;
    close.addEventListener("click", () => this._closeExpanded());
    header.append(title, close);
    const body = document.createElement("div");
    body.className = "expand-body";
    const inner = document.createElement(CARD_TYPE) as PinboardCard;
    inner.setAttribute("expanded", "");
    inner.setConfig({ ...raw, auto_flip: 0, auto_advance: 0, hover_flip: false, ken_burns: false });
    if (this._hass) inner.hass = this._hass;
    inner.jumpTo(this._index);
    body.append(inner);
    dialog.append(header, body);
    dialog.addEventListener("click", (ev) => {
      if (ev.target === dialog) this._closeExpanded();
    });
    dialog.addEventListener("close", () => this._closeExpanded());
    this._root.append(dialog);
    this._expandDialog = dialog;
    this._expandedCard = inner;
    dialog.showModal();
  }

  private _closeExpanded(): void {
    const dialog = this._expandDialog;
    this._expandDialog = undefined;
    this._expandedCard = undefined;
    if (!dialog) return;
    if (dialog.open) dialog.close();
    dialog.remove();
  }

  private _renderNote(view: FaceView, source: NoteSource): void {
    const body = view.noteBody;
    body.replaceChildren();
    const t = (key: string) => translate(this._lang, key);
    if (source.error) {
      const div = document.createElement("div");
      div.className = "error-text";
      div.textContent = source.error;
      body.append(div);
      return;
    }
    if (source.qr) body.append(this._qrElement(source.qr));
    if (source.countdownSet) body.append(this._countdownElement(source));
    if (source.todo) {
      if (source.text.trim()) body.append(this._markdownElement(source.text));
      this._renderTodo(body, source);
      return;
    }
    if (source.calendar.length) {
      if (source.text.trim()) body.append(this._markdownElement(source.text));
      this._renderAgenda(body, source);
      return;
    }
    if (!source.text.trim()) {
      if (source.qr || body.querySelector(".countdown")) return;
      const div = document.createElement("div");
      div.className = "note-empty";
      const strong = document.createElement("span");
      strong.textContent = t("noNote");
      const small = document.createElement("small");
      small.textContent = t("noNoteHelp");
      div.append(strong, small);
      body.append(div);
      return;
    }
    if (this._config?.checklist && hasChecklist(source.text)) {
      const writable = this._canWriteBack(source);
      for (const block of parseNoteBlocks(source.text)) {
        if (block.type === "markdown") {
          body.append(this._markdownElement(block.text));
          continue;
        }
        const list = document.createElement("div");
        list.className = "checklist";
        for (const item of block.items) {
          const label = document.createElement("label");
          label.className = `check${writable ? "" : " static"}`;
          const input = document.createElement("input");
          input.type = "checkbox";
          input.checked = item.checked;
          input.disabled = !writable;
          const text = document.createElement("span");
          text.textContent = item.text;
          label.classList.toggle("done", input.checked);
          if (writable) {
            input.addEventListener("change", () => {
              label.classList.toggle("done", input.checked);
              void this._toggleCheck(source, item.line, input.checked);
            });
          }
          label.append(input, text);
          list.append(label);
        }
        body.append(list);
      }
      return;
    }
    body.append(this._markdownElement(source.text));
  }

  /** The date a countdown page counts to: the entity's state when countdown_entity is set, otherwise the configured date. */
  private _countdownTarget(slide: Slide): string {
    if (slide.countdown_entity) {
      const entity = this._hass?.states[slide.countdown_entity];
      if (!entity || entity.state === "unknown" || entity.state === "unavailable") return "";
      return entity.state;
    }
    return slide.countdown;
  }

  private _countdownElement(source: NoteSource): HTMLElement {
    const t = (key: string, vars?: Record<string, string | number>) => translate(this._lang, key, vars);
    const box = document.createElement("div");
    box.className = "countdown";
    const parsed = parseMoment(source.countdown);
    if (!parsed) {
      box.classList.add("countdown-error");
      box.textContent = t("countdownInvalid");
      return box;
    }
    const now = new Date();
    const moment = source.countdownYearly ? nextYearly(parsed, now) : parsed;
    const left = countdown(moment, now);
    const value = document.createElement("span");
    value.className = "countdown-value";
    const unit = document.createElement("span");
    unit.className = "countdown-unit";
    if (left.value === 0) {
      box.classList.add("countdown-now");
      value.textContent = t(moment.allDay || left.unit === "day" ? "countdownToday" : "countdownNow");
    } else {
      // "12 days", "1 Tag", "3 heures": the number and its unit come apart so the number can be large.
      const parts = new Intl.NumberFormat(this._lang, { style: "unit", unit: left.unit, unitDisplay: "long" }).formatToParts(left.value);
      value.textContent = parts.filter((p) => p.type === "integer" || p.type === "group").map((p) => p.value).join("");
      unit.textContent = parts.filter((p) => p.type === "unit").map((p) => p.value).join("");
      if (!value.textContent) value.textContent = String(left.value);
    }
    box.classList.toggle("countdown-past", left.past);
    const options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
    if (moment.date.getFullYear() !== now.getFullYear()) options.year = "numeric";
    if (!moment.allDay) {
      options.hour = "2-digit";
      options.minute = "2-digit";
    }
    const date = new Intl.DateTimeFormat(this._lang, options).format(moment.date);
    const caption = document.createElement("span");
    caption.className = "countdown-caption";
    caption.textContent = left.value === 0 ? date : t(left.past ? "countdownSince" : "countdownUntil", { date });
    box.append(value);
    if (unit.textContent) box.append(unit);
    box.append(caption);
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", [value.textContent, unit.textContent, caption.textContent].filter(Boolean).join(" "));
    return box;
  }

  private _calendarIds(slide: Slide | NoteSource): string[] {
    const ids = "calendar" in slide ? slide.calendar : slide.calendar_entity;
    return ids.filter((id) => this._hass?.states[id]);
  }

  private _calendarKeyOf(ids: string[], days: number): string {
    return `${ids.join(",")}|${days}`;
  }

  private _calendarState(source: NoteSource): CalendarState | undefined {
    return this._calendars.get(this._calendarKeyOf(this._calendarIds(source), source.calendarDays));
  }

  /** Asks Home Assistant for the coming events of a calendar page, at most every CALENDAR_REFRESH_MS unless forced. */
  private _ensureCalendar(slide: Slide, force = false): void {
    const hass = this._hass;
    const ids = this._calendarIds(slide);
    if (!hass || !ids.length) return;
    const key = this._calendarKeyOf(ids, slide.calendar_days);
    const state: CalendarState = this._calendars.get(key) ?? { loaded: 0, error: "", token: 0 };
    if (!force && Date.now() - state.loaded < CALENDAR_REFRESH_MS) return;
    state.loaded = Date.now();
    const token = ++state.token;
    this._calendars.set(key, state);
    const now = new Date();
    const today = startOfDay(now);
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + slide.calendar_days);
    hass
      .callWS<{ response?: Record<string, { events?: CalendarEvent[] }> }>({
        type: "call_service",
        domain: "calendar",
        service: "get_events",
        target: { entity_id: ids },
        service_data: { start_date_time: localIso(now), end_date_time: localIso(end) },
        return_response: true,
      })
      .then((result) => {
        if (token !== state.token || this._calendars.get(key) !== state) return;
        state.events = ids.map((calendar) => ({ calendar, events: result?.response?.[calendar]?.events ?? [] }));
        state.error = "";
        this._redrawCalendar();
      })
      .catch((err: unknown) => {
        if (token !== state.token || this._calendars.get(key) !== state) return;
        console.warn("Pinboard: could not load the calendar", err);
        state.error = err instanceof Error ? err.message : String((err as { message?: unknown })?.message ?? err);
        // Try again at the next tick rather than in fifteen minutes.
        state.loaded = 0;
        this._redrawCalendar();
      });
  }

  private _resetCalendar(): void {
    this._calendars.clear();
    this._agendaShown = "";
  }

  private _redrawCalendar(): void {
    if (!this._els || this._editing || this._slide.kind !== "note" || !this._slide.calendar_entity.length) return;
    this._renderNote(this._currentFace, this._noteSource(this._slide));
    this._updateScrollState(this._currentFace);
  }

  private _agenda(source: NoteSource): AgendaDay[] {
    return buildAgenda(this._calendarState(source)?.events ?? [], source.calendarDays);
  }

  private _agendaKey(days: AgendaDay[]): string {
    return days.map((day) => `${day.day.getTime()}:${day.events.map((e) => `${e.start.getTime()}-${e.summary}`).join(",")}`).join("|");
  }

  private _renderAgenda(body: HTMLElement, source: NoteSource): void {
    const t = (key: string, vars?: Record<string, string | number>) => translate(this._lang, key, vars);
    const hass = this._hass;
    if (!hass) return;
    for (const id of source.calendar.filter((id) => !hass.states[id])) {
      const div = document.createElement("div");
      div.className = "error-text";
      div.textContent = t("calendarMissing", { entity: id });
      body.append(div);
    }
    if (!source.calendar.some((id) => hass.states[id])) return;
    const state = this._calendarState(source);
    if (state?.error && !state.events) {
      const div = document.createElement("div");
      div.className = "error-text";
      div.textContent = `${t("calendarError")}: ${state.error}`;
      body.append(div);
      return;
    }
    if (!state?.events) {
      const div = document.createElement("div");
      div.className = "note-empty";
      div.textContent = t("historyLoading");
      body.append(div);
      return;
    }
    const days = this._agenda(source);
    this._agendaShown = this._agendaKey(days);
    if (!days.length) {
      const div = document.createElement("div");
      div.className = "note-empty";
      const strong = document.createElement("span");
      strong.textContent = t("calendarEmpty", { count: source.calendarDays });
      div.append(strong);
      body.append(div);
      return;
    }
    const now = new Date();
    const several = source.calendar.length > 1;
    const time = new Intl.DateTimeFormat(this._lang, { hour: "2-digit", minute: "2-digit" });
    const list = document.createElement("div");
    list.className = "agenda";
    for (const day of days) {
      const group = document.createElement("div");
      group.className = "agenda-day";
      const heading = document.createElement("div");
      heading.className = "agenda-date";
      const offset = Math.round((day.day.getTime() - startOfDay(now).getTime()) / (24 * 3600 * 1000));
      if (offset <= 1) {
        const text = new Intl.RelativeTimeFormat(this._lang, { numeric: "auto" }).format(offset, "day");
        heading.textContent = text.charAt(0).toLocaleUpperCase(this._lang) + text.slice(1);
      } else {
        heading.textContent = new Intl.DateTimeFormat(this._lang, { weekday: "long", day: "numeric", month: "long" }).format(day.day);
      }
      group.append(heading);
      for (const event of day.events) {
        const row = document.createElement("div");
        row.className = "agenda-event";
        const when = document.createElement("span");
        when.className = "agenda-time";
        if (event.allDay) {
          when.textContent = t("calendarAllDay");
        } else if (event.continued) {
          when.textContent = t("calendarUntil", { time: time.format(event.end) });
        } else {
          when.textContent = time.format(event.start);
        }
        const what = document.createElement("span");
        what.className = "agenda-summary";
        what.textContent = event.summary;
        row.append(when, what);
        const details = [event.location];
        if (several) details.push(String(hass.states[event.calendar]?.attributes.friendly_name ?? event.calendar));
        const extra = details.filter(Boolean).join(" · ");
        if (extra) {
          const small = document.createElement("small");
          small.className = "agenda-detail";
          small.textContent = extra;
          row.append(small);
        }
        group.append(row);
      }
      list.append(group);
    }
    body.append(list);
  }

  /** Every 30 seconds: countdowns move on, finished events leave the agenda and stale calendars are fetched again. */
  private _tickNote(): void {
    if (!this._els || this._editing || this._tiles) return;
    const slide = this._slide;
    if (!slide || slide.kind !== "note") return;
    const view = this._currentFace;
    const source = this._lastNote;
    if (source?.countdownSet) {
      const box = view.noteBody.querySelector(".countdown");
      if (box) box.replaceWith(this._countdownElement(source));
    }
    if (slide.calendar_entity.length) {
      this._ensureCalendar(slide);
      if (source && this._calendarState(source)?.events && this._agendaKey(this._agenda(source)) !== this._agendaShown) this._redrawCalendar();
    }
  }

  private _renderTodo(body: HTMLElement, source: NoteSource): void {
    const config = this._config;
    const hass = this._hass;
    if (!config || !hass) return;
    const t = (key: string) => translate(this._lang, key);
    const pendingDelete = this._todoPendingDelete?.entity === source.todo ? this._todoPendingDelete : undefined;
    const removed = new Set(pendingDelete?.items.map((item) => item.uid));
    const items = (this._todoEntity === source.todo ? this._todoItems : []).filter((item) => !removed.has(item.uid));
    const pending = items.filter((item) => item.status !== "completed");
    const open = config.todo_sort === "due" ? sortByDue(pending) : pending;
    // Dragging follows the list's own order, so it is offered only when that order is shown.
    const features = Number(hass.states[source.todo]?.attributes.supported_features ?? 0);
    const canMove = config.todo_sort !== "due" && (features & TODO_FEATURE_MOVE) !== 0 && pending.length > 1;
    const canDelete = (features & TODO_FEATURE_DELETE) !== 0;
    const done = items.filter((item) => item.status === "completed");

    const row = (item: TodoItem) => {
      const wrapper = document.createElement("div");
      wrapper.className = "todo-item";
      const label = document.createElement("label");
      label.className = `check${item.status === "completed" ? " done" : ""}${this._todoBusy.has(item.uid) ? " busy" : ""}`;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = item.status === "completed";
      input.disabled = this._todoBusy.has(item.uid);
      const text = document.createElement("span");
      text.textContent = item.summary;
      const due = describeDue(item.due, this._lang);
      if (due) {
        const chip = document.createElement("span");
        chip.className = `todo-due ${due.state}`;
        const dueIcon = document.createElement("ha-icon");
        dueIcon.setAttribute("icon", due.state === "overdue" ? "mdi:calendar-alert" : "mdi:calendar-blank-outline");
        const dueText = document.createElement("span");
        dueText.textContent = due.text;
        chip.append(dueIcon, dueText);
        if (due.state === "overdue" && item.status !== "completed") {
          chip.title = t("todoOverdue");
          dueText.textContent = `${t("todoOverdue")} · ${due.text}`;
        }
        text.append(" ", chip);
      }
      input.addEventListener("change", () => {
        label.classList.toggle("done", input.checked);
        void this._setTodoStatus(source.todo, item, input.checked);
      });
      label.append(input, text);
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "icon-button todo-edit";
      edit.title = t("todoEdit");
      edit.setAttribute("aria-label", t("todoEdit"));
      edit.innerHTML = `<ha-icon icon="mdi:pencil-outline"></ha-icon>`;
      const holder = document.createElement("div");
      holder.dataset.uid = item.uid;
      if (canMove && item.status !== "completed") {
        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "icon-button todo-handle";
        handle.title = t("todoMove");
        handle.setAttribute("aria-label", `${t("todoMove")}: ${item.summary}`);
        handle.innerHTML = `<ha-icon icon="mdi:drag-vertical"></ha-icon>`;
        this._bindTodoHandle(handle, holder, source.todo);
        wrapper.append(handle);
      }
      wrapper.append(label, edit);
      holder.append(wrapper);
      if (item.description) {
        const desc = document.createElement("div");
        desc.className = "todo-desc";
        desc.append(this._markdownElement(item.description));
        holder.append(desc);
      }
      edit.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._openTodoEditor(holder, source.todo, item, features);
      });
      return holder;
    };

    if (!items.length) {
      const div = document.createElement("div");
      div.className = "note-empty";
      const strong = document.createElement("span");
      strong.textContent = t("todoEmpty");
      const small = document.createElement("small");
      small.textContent = t("todoEmptyHelp");
      div.append(strong, small);
      body.append(div);
    } else {
      const list = document.createElement("div");
      list.className = "checklist";
      open.forEach((item) => list.append(row(item)));
      body.append(list);
      if (done.length && config.todo_show_completed) {
        const heading = document.createElement("div");
        heading.className = "todo-section";
        const headingText = document.createElement("span");
        headingText.textContent = `${t("todoDone")} · ${done.length}`;
        heading.append(headingText);
        if (canDelete) {
          const clear = document.createElement("button");
          clear.type = "button";
          clear.className = "todo-clear";
          clear.textContent = t("todoClear");
          clear.title = t("todoClearHelp");
          clear.setAttribute("aria-label", t("todoClearHelp"));
          clear.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this._deleteTodoLater(source.todo, done);
          });
          heading.append(clear);
        }
        const doneList = document.createElement("div");
        doneList.className = "checklist";
        done.forEach((item) => doneList.append(row(item)));
        body.append(heading, doneList);
      }
    }

    if (pendingDelete) {
      const bar = document.createElement("div");
      bar.className = "todo-undo";
      bar.setAttribute("role", "status");
      const message = document.createElement("span");
      message.textContent =
        pendingDelete.items.length === 1
          ? translate(this._lang, "todoDeleted", { title: pendingDelete.items[0].summary })
          : translate(this._lang, "todoCleared", { count: String(pendingDelete.items.length) });
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "btn";
      undo.textContent = t("undo");
      undo.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._undoTodoDelete();
      });
      bar.append(message, undo);
      body.append(bar);
    }

    if (config.todo_add) {
      const add = document.createElement("div");
      add.className = "todo-add";
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = t("todoAdd");
      input.setAttribute("aria-label", t("todoAdd"));
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", t("todoAdd"));
      button.innerHTML = `<ha-icon icon="mdi:plus"></ha-icon>`;
      const submit = () => {
        const value = input.value.trim();
        if (!value) return;
        input.value = "";
        void this._addTodoItem(source.todo, value);
      };
      button.addEventListener("click", (ev) => {
        ev.stopPropagation();
        submit();
      });
      input.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Enter") {
          ev.preventDefault();
          submit();
        }
      });
      input.addEventListener("click", (ev) => ev.stopPropagation());
      add.append(input, button);
      body.append(add);
    }

    // Suggestions already on the list as open items are left out; a completed one is opened again instead of added twice.
    const openNames = new Set(pending.map((item) => item.summary.trim().toLocaleLowerCase()));
    const offered = source.suggestions.filter((name) => !openNames.has(name.toLocaleLowerCase()));
    if (offered.length && this._todoEntity === source.todo) {
      const chips = document.createElement("div");
      chips.className = "todo-suggestions";
      chips.setAttribute("role", "group");
      chips.setAttribute("aria-label", t("todoSuggestions"));
      for (const name of offered) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "todo-suggestion";
        chip.innerHTML = `<ha-icon icon="mdi:plus"></ha-icon>`;
        chip.append(document.createTextNode(name));
        chip.setAttribute("aria-label", translate(this._lang, "todoSuggest", { title: name }));
        chip.addEventListener("click", (ev) => {
          ev.stopPropagation();
          chip.disabled = true;
          const completed = done.find((item) => item.summary.trim().toLocaleLowerCase() === name.toLocaleLowerCase());
          if (completed) void this._setTodoStatus(source.todo, completed, false);
          else void this._addTodoItem(source.todo, name);
        });
        chips.append(chip);
      }
      body.append(chips);
    }
  }

  private _ensureTodo(slide: Slide): void {
    const entity = slide.todo_entity;
    if (!entity || !this._hass) {
      if (this._todoEntity) this._unsubscribeTodo();
      return;
    }
    if (entity === this._todoEntity) return;
    this._unsubscribeTodo();
    this._todoEntity = entity;
    const apply = (items: TodoItem[]) => {
      if (this._todoEntity !== entity) return;
      const key = JSON.stringify(items.map((i) => [i.uid, i.summary, i.status, i.due ?? "", i.description ?? ""]));
      if (key === this._todoKey) return;
      this._todoKey = key;
      this._todoItems = items;
      this._todoBusy.clear();
      if (this._todoDragging) {
        this._todoDeferred = true;
        return;
      }
      if (this._els && this._slide.todo_entity === entity && !this._editing) {
        this._renderNote(this._currentFace, this._noteSource(this._slide));
        this._updateScrollState(this._currentFace);
      }
    };
    if (this._hass.connection) {
      this._todoUnsub = this._hass.connection.subscribeMessage<{ items?: TodoItem[] }>(
        (message) => apply(message.items ?? []),
        { type: "todo/item/subscribe", entity_id: entity },
      );
      this._todoUnsub.catch(() => undefined);
    } else {
      void this._hass
        .callWS<{ items?: TodoItem[] }>({ type: "todo/item/list", entity_id: entity })
        .then((result) => apply(result.items ?? []))
        .catch(() => undefined);
    }
  }

  private _unsubscribeTodo(): void {
    const pending = this._todoUnsub;
    this._todoUnsub = undefined;
    this._todoEntity = "";
    this._todoItems = [];
    this._todoKey = "";
    this._todoBusy.clear();
    if (pending) pending.then((unsub) => unsub()).catch(() => undefined);
  }

  private async _setTodoStatus(entity: string, item: TodoItem, completed: boolean): Promise<void> {
    if (!this._hass) return;
    this._todoBusy.add(item.uid);
    try {
      await this._hass.callService("todo", "update_item", {
        entity_id: entity,
        item: item.uid,
        status: completed ? "completed" : "needs_action",
      });
    } catch (err) {
      console.warn("Pinboard: could not update the to-do item", err);
      this._todoBusy.delete(item.uid);
      this._todoKey = "";
      this._renderNote(this._currentFace, this._noteSource(this._slide));
    }
  }

  /** Inline form for a to-do item: title, details and, where the list stores one, the due date. */
  private _openTodoEditor(holder: HTMLElement, entity: string, item: TodoItem, features: number): void {
    const hass = this._hass;
    if (!hass || holder.querySelector(".todo-editor")) return;
    const t = (key: string) => translate(this._lang, key);
    holder.querySelector(".todo-desc")?.classList.add("hidden");
    const form = document.createElement("div");
    form.className = "todo-editor";
    const title = document.createElement("input");
    title.type = "text";
    title.value = item.summary;
    title.placeholder = t("todoTitle");
    const details = document.createElement("textarea");
    details.rows = 4;
    details.value = item.description ?? "";
    details.placeholder = t("todoDetails");
    const toolbar = buildToolbar(details, t);
    const withDate = (features & (TODO_FEATURE_DUE_DATE | TODO_FEATURE_DUE_DATETIME)) !== 0;
    const withTime = (features & TODO_FEATURE_DUE_DATETIME) !== 0;
    const original = dueFields(item.due);
    const dueRow = document.createElement("div");
    dueRow.className = "todo-due-fields";
    const dueDate = document.createElement("input");
    dueDate.type = "date";
    dueDate.value = original.date;
    dueDate.setAttribute("aria-label", t("todoDue"));
    const dueTime = document.createElement("input");
    dueTime.type = "time";
    dueTime.value = original.time;
    dueTime.setAttribute("aria-label", t("todoDueTime"));
    if (withDate) {
      const dueLabel = document.createElement("span");
      dueLabel.textContent = t("todoDue");
      dueRow.append(dueLabel, dueDate);
      if (withTime) dueRow.append(dueTime);
    }
    const actions = document.createElement("div");
    actions.className = "actions";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn";
    remove.textContent = t("todoDelete");
    const spacer = document.createElement("div");
    spacer.className = "spacer";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "btn";
    cancel.textContent = t("cancel");
    const save = document.createElement("button");
    save.type = "button";
    save.className = "btn primary";
    save.textContent = t("save");
    actions.append(remove, spacer, cancel, save);
    form.append(title, toolbar, details);
    if (withDate) form.append(dueRow);
    form.append(actions);
    holder.append(form);
    for (const el of [title, details, dueDate, dueTime] as Array<HTMLInputElement | HTMLTextAreaElement>) {
      el.addEventListener("keydown", (event: Event) => {
        const ev = event as KeyboardEvent;
        ev.stopPropagation();
        if (ev.key === "Escape") close();
        if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey || el === title)) {
          ev.preventDefault();
          void submit();
        }
      });
      el.addEventListener("click", (ev) => ev.stopPropagation());
    }
    const close = () => {
      form.remove();
      holder.querySelector(".todo-desc")?.classList.remove("hidden");
    };
    const submit = async () => {
      const summary = title.value.trim() || item.summary;
      const description = details.value.trim();
      save.disabled = true;
      try {
        const data: Record<string, unknown> = { entity_id: entity, item: item.uid };
        if (summary !== item.summary) data.rename = summary;
        if (description !== (item.description ?? "")) data.description = description;
        if (withDate) Object.assign(data, dueChange(original, dueDate.value, withTime ? dueTime.value : "", (features & TODO_FEATURE_DUE_DATE) !== 0));
        if (Object.keys(data).length > 2) await hass.callService("todo", "update_item", data);
        close();
      } catch (err) {
        console.warn("Pinboard: could not update the to-do item", err);
        save.disabled = false;
      }
    };
    cancel.addEventListener("click", close);
    save.addEventListener("click", () => void submit());
    remove.addEventListener("click", (ev) => {
      ev.stopPropagation();
      close();
      this._deleteTodoLater(entity, item);
    });
    title.focus();
  }

  /** Drag with mouse or finger, or move one step with the arrow keys; Home Assistant stores the order. */
  private _bindTodoHandle(handle: HTMLButtonElement, holder: HTMLElement, entity: string): void {
    const rows = () => Array.from(holder.parentElement?.children ?? []) as HTMLElement[];
    let startIndex = -1;
    // Moving the row in the DOM drops pointer capture, so the drag follows the window instead.
    const onMove = (ev: PointerEvent) => {
      const list = holder.parentElement;
      if (!list) return;
      for (const other of rows()) {
        if (other === holder) continue;
        const rect = other.getBoundingClientRect();
        const middle = rect.top + rect.height / 2;
        const before = rows().indexOf(other) < rows().indexOf(holder);
        if (before && ev.clientY < middle) {
          list.insertBefore(holder, other);
          break;
        }
        if (!before && ev.clientY > middle) {
          list.insertBefore(holder, other.nextSibling);
        }
      }
    };
    const finish = () => {
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", finish, true);
      window.removeEventListener("pointercancel", finish, true);
      holder.classList.remove("dragging");
      this._todoDragging = false;
      const moved = rows().indexOf(holder) !== startIndex;
      if (moved) void this._moveTodoItem(entity, holder.dataset.uid ?? "", rows(), holder);
      else if (this._todoDeferred) this._rerenderTodo();
      this._todoDeferred = false;
    };
    handle.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || this._todoDragging) return;
      ev.preventDefault();
      ev.stopPropagation();
      startIndex = rows().indexOf(holder);
      this._todoDragging = true;
      holder.classList.add("dragging");
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", finish, true);
      window.addEventListener("pointercancel", finish, true);
    });
    // Keep the card's own gestures (swipe, hold) out of a drag that started on the handle.
    for (const type of ["pointermove", "pointerup", "pointercancel"] as const) {
      handle.addEventListener(type, (ev) => ev.stopPropagation());
    }
    handle.addEventListener("click", (ev) => ev.stopPropagation());
    handle.addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
      ev.preventDefault();
      ev.stopPropagation();
      const list = holder.parentElement;
      const all = rows();
      const index = all.indexOf(holder);
      const target = ev.key === "ArrowUp" ? index - 1 : index + 1;
      if (!list || target < 0 || target >= all.length) return;
      list.insertBefore(holder, ev.key === "ArrowUp" ? all[target] : all[target].nextSibling);
      void this._moveTodoItem(entity, holder.dataset.uid ?? "", rows(), holder, true);
    });
  }

  /** Sends the new position as "after this item" (or first), which is how Home Assistant stores order. */
  private async _moveTodoItem(entity: string, uid: string, rows: HTMLElement[], holder: HTMLElement, refocus = false): Promise<void> {
    const hass = this._hass;
    if (!hass || !uid) return;
    const index = rows.indexOf(holder);
    const previous = index > 0 ? rows[index - 1].dataset.uid : undefined;
    const items = this._todoItems.filter((item) => item.uid !== uid);
    const item = this._todoItems.find((candidate) => candidate.uid === uid);
    if (item) {
      const at = previous ? items.findIndex((candidate) => candidate.uid === previous) + 1 : 0;
      items.splice(at, 0, item);
      this._todoItems = items;
    }
    const message: Record<string, unknown> = { type: "todo/item/move", entity_id: entity, uid };
    if (previous) message.previous_uid = previous;
    try {
      await hass.callWS(message);
    } catch (err) {
      console.warn("Pinboard: could not move the to-do item", err);
      this._todoKey = "";
    }
    this._rerenderTodo();
    if (refocus) {
      const handle = this._currentFace.noteBody.querySelector<HTMLElement>(`[data-uid="${CSS.escape(uid)}"] .todo-handle`);
      handle?.focus();
    }
  }

  private _rerenderTodo(): void {
    if (!this._els || !this._slide.todo_entity || this._editing) return;
    this._renderNote(this._currentFace, this._noteSource(this._slide));
    this._updateScrollState(this._currentFace);
  }

  /** Hides the items at once and removes them after TODO_UNDO_MS unless "Undo" is pressed first. */
  private _deleteTodoLater(entity: string, item: TodoItem | TodoItem[]): void {
    this._commitTodoDelete();
    const items = Array.isArray(item) ? [...item] : [item];
    if (!items.length) return;
    const timer = window.setTimeout(() => this._commitTodoDelete(), TODO_UNDO_MS);
    this._todoPendingDelete = { entity, items, timer };
    this._rerenderTodo();
  }

  private _undoTodoDelete(): void {
    const pending = this._todoPendingDelete;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    this._todoPendingDelete = undefined;
    this._rerenderTodo();
  }

  private _commitTodoDelete(): void {
    const pending = this._todoPendingDelete;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    this._todoPendingDelete = undefined;
    const hass = this._hass;
    if (hass) {
      void hass
        .callService("todo", "remove_item", { entity_id: pending.entity, item: pending.items.map((item) => item.uid) })
        .catch((err: unknown) => {
          console.warn("Pinboard: could not delete the to-do item", err);
          this._rerenderTodo();
        });
    }
    this._rerenderTodo();
  }

  private async _addTodoItem(entity: string, summary: string): Promise<void> {
    if (!this._hass) return;
    try {
      await this._hass.callService("todo", "add_item", { entity_id: entity, item: summary });
    } catch (err) {
      console.warn("Pinboard: could not add the to-do item", err);
    }
  }

  private _markdownElement(text: string): HTMLElement {
    if (this._markdownReady) {
      const md = document.createElement("ha-markdown") as HTMLElement & { content?: string; breaks?: boolean };
      md.setAttribute("breaks", "");
      md.breaks = true;
      md.content = text;
      return md;
    }
    const div = document.createElement("div");
    div.className = "note-text";
    div.textContent = text;
    return div;
  }

  private _canWriteBack(source: NoteSource): boolean {
    return Boolean(this._config?.checklist_writeback) && source.editable && !source.templated && Boolean(this._hass);
  }

  private async _toggleCheck(source: NoteSource, line: number, checked: boolean): Promise<void> {
    if (!this._canWriteBack(source) || !this._hass) return;
    const value = toggleChecklistLine(source.raw, line, checked);
    this._lastNote = { ...source, raw: value, text: value };
    try {
      await this._hass.callService(source.domain, "set_value", { entity_id: source.entityId, value });
    } catch (err) {
      console.warn("Pinboard: could not save the checklist", err);
      this._lastNote = undefined;
      this._applyHass();
    }
  }

  private _ensureMarkdown(): void {
    if (this._markdownReady) return;
    window
      .loadCardHelpers?.()
      .then((helpers) => {
        helpers.createCardElement({ type: "markdown", content: " " });
      })
      .catch(() => undefined);
    void customElements.whenDefined("ha-markdown").then(() => {
      this._markdownReady = true;
      if (this._els && this._lastNote && !this._editing && this._slide.kind === "note") {
        this._renderNote(this._currentFace, this._lastNote);
      }
    });
  }

  private _startEdit(): void {
    const els = this._els;
    if (!els || this._slide.kind !== "note" || !this._hass) return;
    const view = this._currentFace;
    const source = this._lastNote ?? this._noteSource(this._slide);
    if (!source.editable) return;
    this._editing = true;
    this._stopTimers();
    els.scene.classList.add("editing");
    els.stage.classList.add("editing");
    this._closeHistory(view);
    view.noteBody.style.display = "none";
    view.noteFooter.style.display = "none";
    view.editButton.classList.add("hidden");
    view.noteEditor.classList.add("visible");
    view.errorText.textContent = "";
    view.textarea.value = source.text;
    if (source.max) {
      view.textarea.maxLength = source.max;
    } else {
      view.textarea.removeAttribute("maxlength");
    }
    this._updateCounter();
    view.textarea.focus();
    view.textarea.setSelectionRange(view.textarea.value.length, view.textarea.value.length);
  }

  private _finishEdit(): void {
    const els = this._els;
    if (!els) return;
    const view = this._currentFace;
    this._editing = false;
    this._saving = false;
    els.scene.classList.remove("editing");
    els.stage.classList.remove("editing");
    view.noteBody.style.display = "";
    view.noteFooter.style.display = "";
    view.noteEditor.classList.remove("visible");
    view.saveButton.disabled = false;
    view.cancelButton.disabled = false;
    view.saveButton.textContent = translate(this._lang, "save");
    const source = this._noteSource(this._slide);
    this._lastNote = source;
    view.editButton.classList.toggle("hidden", !source.editable);
    this._renderNote(view, source);
    this._renderMetaFor(view, source);
    this._updateScrollState(view);
    this._startTimers();
    els.stage.focus({ preventScroll: true });
  }

  private _cancelEdit(): void {
    if (!this._editing || this._saving) return;
    this._finishEdit();
  }

  private async _saveEdit(): Promise<void> {
    const els = this._els;
    if (!els || !this._hass || !this._editing || this._saving) return;
    const view = this._currentFace;
    const source = this._lastNote ?? this._noteSource(this._slide);
    const value = view.textarea.value;
    if (value === source.text) {
      this._finishEdit();
      return;
    }
    this._saving = true;
    view.saveButton.disabled = true;
    view.cancelButton.disabled = true;
    view.saveButton.textContent = translate(this._lang, "saving");
    view.errorText.textContent = "";
    try {
      await this._hass.callService(source.domain, "set_value", { entity_id: source.entityId, value });
      this._lastNote = { ...source, text: value };
      this._finishEdit();
      this._renderNote(view, this._lastNote);
    } catch (err) {
      this._saving = false;
      view.saveButton.disabled = false;
      view.cancelButton.disabled = false;
      view.saveButton.textContent = translate(this._lang, "save");
      const message = err instanceof Error ? err.message : (err as { message?: string })?.message;
      view.errorText.textContent = `${translate(this._lang, "saveFailed")}${message ? `: ${message}` : ""}`;
    }
  }

  private _updateCounter(): void {
    if (!this._els) return;
    const view = this._currentFace;
    const max = (this._lastNote ?? this._noteSource(this._slide)).max;
    if (!max) {
      view.counter.textContent = "";
      return;
    }
    const left = max - view.textarea.value.length;
    view.counter.textContent = translate(this._lang, "charsLeft", { count: left });
    view.counter.classList.toggle("over", left < 0);
  }

  private _gestureAllowed(ev: PointerEvent): boolean {
    if (this._editing) return false;
    for (const node of ev.composedPath()) {
      if (node instanceof HTMLAnchorElement || node instanceof HTMLButtonElement) return false;
      if (node instanceof HTMLInputElement || node instanceof HTMLLabelElement) return false;
      if (node instanceof HTMLElement && node.classList.contains("audio-progress")) return false;
      if (node instanceof HTMLElement && (node.classList.contains("note-editor") || node.classList.contains("todo-editor"))) return false;
    }
    return true;
  }

  private async _handleGesture(kind: ActionKind): Promise<void> {
    const config = this._config;
    if (!config || this._editing) return;
    if (kind === "tap") {
      const root = this._root as ShadowRoot & { getSelection?: () => Selection | null };
      const selection = root.getSelection ? root.getSelection() : window.getSelection();
      if (selection && selection.toString().length > 0) return;
    }
    const slide = this._slide;
    // Default entities come from the config entry, so a picture slide still knows its note entity.
    const entry = config.entries[slide.entry] ?? slide;
    const action =
      kind === "hold"
        ? (slide.hold_action ?? config.hold_action)
        : kind === "double_tap"
          ? (slide.double_tap_action ?? config.double_tap_action)
          : (slide.tap_action ?? config.tap_action);
    // A long press with nothing configured enlarges the page, which is what a small card needs most.
    if (kind === "hold" && action.action === "none" && this._expandAllowed()) {
      this.expand();
      return;
    }
    try {
      const result = await runAction(
        this,
        this._hass,
        { note_entity: entry.note_entity, image_entity: entry.image_entity },
        action,
        translate(this._lang, "confirm"),
      );
      if (result === "flip") this.goTo("next");
      else if (result === "expand") this.expand();
    } catch (err) {
      console.warn("Pinboard: action failed", err);
    }
  }

  private readonly _onStageKeydown = (ev: KeyboardEvent): void => {
    if (this._editing || ev.target !== this._els?.stage) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      void this._handleGesture("tap");
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault();
      this.goTo("next");
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      this.goTo("prev");
    }
  };

  private readonly _onMouseEnter = (): void => {
    if (!this._config?.hover_flip || !this._hoverQuery.matches || this._editing) return;
    this.goTo("next");
  };

  private readonly _onMouseLeave = (): void => {
    if (!this._config?.hover_flip || !this._hoverQuery.matches || this._editing) return;
    const start = this._startIndex();
    if (start !== this._index) this._go(start, -1, true);
  };

  private readonly _onMotionChange = (): void => {
    this._applyMode();
  };

  /** A hidden tab stops the timer; it restarts with a full interval once the page shows again. */
  private readonly _onVisibilityChange = (): void => {
    if (document.hidden) this._stopTimers();
    else this._startTimers();
  };

  private _hideLater(hide: () => void, ms: number): void {
    const timer = window.setTimeout(() => {
      this._statusTimers.delete(timer);
      hide();
    }, ms);
    this._statusTimers.add(timer);
  }

  /** Automatic paging waits while someone listens, records, reads the history or has the card enlarged. */
  private _autoPaused(): boolean {
    if (this._editing || document.hidden) return true;
    if (this._audio && !this._audio.paused && !this._audio.ended) return true;
    if (this._recorder) return true;
    if (this._expandDialog?.open) return true;
    const face = this._els ? this._currentFace : undefined;
    return Boolean(face && !face.historyPanel.classList.contains("hidden"));
  }

  private _startTimers(): void {
    this._stopTimers();
    const config = this._config;
    if (!this.isConnected || !config || this._tiles || !this._els || document.hidden) return;
    const seconds = config.auto_flip || config.auto_advance;
    if (seconds > 0 && this._slides().length > 1) {
      this._autoTimer = window.setInterval(() => {
        if (this._autoPaused()) return;
        this._autoStepping = true;
        try {
          this.goTo("next");
        } finally {
          this._autoStepping = false;
        }
      }, seconds * 1000);
    }
  }

  private _stopTimers(): void {
    window.clearInterval(this._autoTimer);
    this._autoTimer = undefined;
  }

  private _restartTimers(): void {
    if (this._autoTimer !== undefined) this._startTimers();
  }

  private _observeResize(): void {
    if (!this._els || typeof ResizeObserver === "undefined") return;
    this._resizeObserver?.disconnect();
    this._resizeObserver = new ResizeObserver(() => {
      this._updateDepth();
      if (this._els) this._updateScrollState(this._currentFace);
    });
    this._resizeObserver.observe(this._els.stage);
  }

  /** The cube keeps its faces at half the stage size; re-place them when the card resizes. */
  private _updateDepth(): void {
    const els = this._els;
    if (!els || this._mode() !== "cube") return;
    els.scene.classList.add("no-transition");
    els.faces.forEach((view, i) => {
      view.el.style.transform = this._faceTransform(this._faceAngle[i]);
    });
    els.scene.style.transform = this._sceneTransform(this._angle);
    void els.scene.offsetWidth;
    els.scene.classList.remove("no-transition");
  }
}
