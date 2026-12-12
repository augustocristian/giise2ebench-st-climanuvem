import BasePage from './BasePage';
import CapturePage from './CapturePage';
import ProfilePage from './ProfilePage';
import WelcomePage from './WelcomePage';

const WELCOME_MESSAGE = 'home-welcome';
const ANALYZE_CARD = 'home-analyze-card';
const HISTORY_CARD = 'home-history-card';
const LOGOUT_CARD = 'home-logout-card';

/**
 * Page Object for the Home screen — shown after a successful login.
 * Constructing this object waits until both the welcome message and the
 * "Analyze Image" quick-action card are visible.
 */
export default class HomePage extends BasePage {
  constructor() {
    super();
    this.byTestId(WELCOME_MESSAGE).should('be.visible');
    this.byTestId(ANALYZE_CARD).should('be.visible');
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  assertWelcomeMessageVisible() {
    this.byTestId(WELCOME_MESSAGE).should('be.visible');
    return this;
  }

  assertAnalyzeCardVisible() {
    this.byTestId(ANALYZE_CARD).should('be.visible');
    return this;
  }

  assertHistoryCardVisible() {
    this.byTestId(HISTORY_CARD).should('be.visible');
    return this;
  }

  assertLogoutCardVisible() {
    this.byTestId(LOGOUT_CARD).should('be.visible');
    return this;
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  /** Navigates to the Capture screen. */
  clickAnalyzeImage() {
    this.clickTestId(ANALYZE_CARD);
    return new CapturePage();
  }

  /** Opens Profile through the router URL, avoiding flaky React Native Web card clicks. */
  clickProfile() {
    cy.visit('/profile');
    cy.location('pathname').should('include', '/profile');
    return new ProfilePage();
  }

  /** Clicks "Log Out" and waits for the Welcome screen to re-appear. */
  clickLogout() {
    this.clickTestId(LOGOUT_CARD);
    return new WelcomePage();
  }
}
