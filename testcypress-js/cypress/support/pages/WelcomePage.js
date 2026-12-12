import BasePage from './BasePage';
import LoginPage from './LoginPage';
import HomePage from './HomePage';

const GUEST_BUTTON = 'welcome-guest-button';
const LOGIN_BUTTON = 'welcome-login-button';
const APP_TITLE = 'welcome-title';
const TAGLINE = 'welcome-tagline';
const HOME_MARKER = 'home-welcome';

/**
 * Page Object for the Welcome (root) screen — the first page any visitor sees.
 * Constructing this object waits until the guest-login button is visible,
 * guaranteeing the app has fully mounted before any assertion runs.
 */
export default class WelcomePage extends BasePage {
  constructor() {
    super();
    this.byTestId(GUEST_BUTTON).should('be.visible');
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  assertAppTitleVisible() {
    this.byTestId(APP_TITLE).should('be.visible');
    return this;
  }

  assertTaglineVisible() {
    this.byTestId(TAGLINE).should('be.visible');
    return this;
  }

  assertLoginButtonVisible() {
    this.byTestId(LOGIN_BUTTON).should('be.visible');
    return this;
  }

  assertGuestButtonVisible() {
    this.byTestId(GUEST_BUTTON).should('be.visible');
    return this;
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  /** Clicks "Log In" and waits for the Login form to appear. */
  clickLoginButton() {
    this.clickTestIdUntil(LOGIN_BUTTON, (doc) => doc.querySelector('input') !== null);
    return new LoginPage();
  }

  /**
   * Clicks "Continue as guest", which triggers Firebase anonymous auth,
   * and waits for the Home screen to mount.
   */
  clickAnonymousLogin() {
    this.clickTestIdUntil(GUEST_BUTTON, (doc) => doc.querySelector(`[data-testid="${HOME_MARKER}"]`) !== null);
    return new HomePage();
  }
}
