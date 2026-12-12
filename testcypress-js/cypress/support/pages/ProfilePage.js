import BasePage from './BasePage';
const PROFILE_TITLE = 'profile-title';
const GUEST_PREFS = 'profile-guest-preferences';
const USERNAME_SECTION = 'profile-username-section';
const DELETE_ACCOUNT = 'profile-delete-account-button';
const CONFIRM_DELETE = 'profile-delete-confirm-button';
const CANCEL = 'profile-delete-cancel-button';
const ACCEPT = 'dialog-accept-button';
const USERNAME_INPUT = 'profile-username-input';
const SAVE_BUTTON = 'profile-save-button';
const STATUS_FEEDBACK = 'profile-feedback';

/** Page Object for profile configuration — mirrors both guest and authenticated states. */
export default class ProfilePage extends BasePage {
  constructor() {
    super();
    this.byTestId(PROFILE_TITLE).should('be.visible');
  }

  // ── Locator helpers ──────────────────────────────────────────────────────

  usernameInput() {
    return this.byTestId(USERNAME_INPUT);
  }

  saveButton() {
    return this.byTestId(SAVE_BUTTON);
  }

  // ── Assertions / queries ─────────────────────────────────────────────────

  assertGuestPreferencesVisible() {
    this.byTestId(GUEST_PREFS).should('be.visible');
    return this;
  }

  waitForGuestProfile() {
    this.byTestId(GUEST_PREFS).should('be.visible');
    return this;
  }

  assertUsernameSectionVisible() {
    this.byTestId(USERNAME_SECTION).should('be.visible');
    return this;
  }

  assertDeleteAccountVisible() {
    this.byTestId(DELETE_ACCOUNT).should('be.visible');
    return this;
  }

  waitForAuthenticatedProfile() {
    this.byTestId(USERNAME_SECTION).should('be.visible');
    this.byTestId(DELETE_ACCOUNT).should('be.visible');
    return this;
  }

  assertDeleteConfirmVisible() {
    this.byTestId(CONFIRM_DELETE).should('be.visible');
    return this;
  }

  assertDeleteConfirmGone() {
    cy.get(`[data-testid="${CONFIRM_DELETE}"]`).should('not.exist');
    return this;
  }

  currentUsername() {
    return this.usernameInput().invoke('val');
  }

  /** Yields (Cypress-chainable) true when the Save action is enabled. */
  isSaveButtonEnabled() {
    return this.saveButton().then(($button) => {
      const target = $button.closest('[role="button"],button,[tabindex]').get(0) || $button.get(0);
      return cy.window().then((win) => {
        const disabled =
          target.getAttribute('aria-disabled') === 'true' ||
          target.disabled === true ||
          win.getComputedStyle(target).pointerEvents === 'none';
        return !disabled;
      });
    });
  }

  hasStoredTheme(value) {
    return this.storedValue('appTheme').then((stored) => stored === value);
  }

  hasStoredLanguage(value) {
    return this.storedValue('appLanguage').then((stored) => stored === value);
  }

  storedValue(key) {
    return cy.window().then((win) => win.localStorage.getItem(key));
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  chooseLightTheme() {
    return this.chooseTheme('profile-theme-light', 'light');
  }

  chooseDarkTheme() {
    return this.chooseTheme('profile-theme-dark', 'dark');
  }

  chooseSystemTheme() {
    this.clickTestId('profile-theme-system');
    this.waitForStoredValue('appTheme', 'system');
    return this;
  }

  chooseEnglishLanguage() {
    this.clickTestId('profile-language-english');
    this.waitForStoredValue('appLanguage', 'en');
    return this;
  }

  chooseSpanishLanguage() {
    this.clickTestId('profile-language-spanish');
    this.waitForStoredValue('appLanguage', 'es');
    return this;
  }

  chooseSystemLanguage() {
    this.clickTestId('profile-language-system');
    this.waitForStoredValue('appLanguage', 'system');
    return this;
  }

  setUsername(username) {
    this.replaceText(this.usernameInput(), username);
    return this;
  }

  updateUsername(username) {
    this.setUsername(username);
    this.clickTestId(SAVE_BUTTON);
    return this;
  }

  waitForProfileFeedback() {
    this.byTestId(STATUS_FEEDBACK).should('be.visible');
    return this;
  }

  closeProfileFeedback() {
    this.clickTestId(ACCEPT);
    cy.get(`[data-testid="${STATUS_FEEDBACK}"]`).should('not.exist');
    return this;
  }

  openDeleteAccountDialog() {
    this.clickTestId(DELETE_ACCOUNT);
    this.assertDeleteConfirmVisible();
    return this;
  }

  cancelDeleteAccount() {
    this.clickTestId(CANCEL);
    this.assertDeleteConfirmGone();
    return this;
  }

  // ── Internals ────────────────────────────────────────────────────────────

  chooseTheme(optionTestId, storedValue) {
    this.clickTestId(optionTestId);
    this.waitForStoredValue('appTheme', storedValue);
    return this;
  }

  waitForStoredValue(key, expectedValue) {
    cy.window()
      .its('localStorage')
      .invoke('getItem', key)
      .should('eq', expectedValue);
    return this;
  }
}
