import BasePage from './BasePage';

const CAMERA_CARD = 'capture-camera-card';
const GALLERY_CARD = 'capture-gallery-card';
const EXPLAINABILITY = 'capture-explainability';
const FORMATS_INFO = 'capture-formats-info';
const PAGE_HEADER = 'capture-header';

/**
 * Page Object for the Capture (image-upload) screen. Constructing this
 * object waits until the "Take Photo" card is visible.
 */
export default class CapturePage extends BasePage {
  constructor() {
    super();
    this.byTestId(CAMERA_CARD).should('be.visible');
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  assertCameraOptionVisible() {
    this.byTestId(CAMERA_CARD).should('be.visible');
    return this;
  }

  assertGalleryOptionVisible() {
    this.byTestId(GALLERY_CARD).should('be.visible');
    return this;
  }

  assertExplainabilityVisible() {
    this.byTestId(EXPLAINABILITY).should('be.visible');
    return this;
  }

  assertFormatsInfoVisible() {
    this.byTestId(FORMATS_INFO).should('be.visible');
    return this;
  }

  assertPageHeaderVisible() {
    this.byTestId(PAGE_HEADER).should('be.visible');
    return this;
  }
}
