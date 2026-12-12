import BasePage from './BasePage';
import RegisterPage from './RegisterPage';
import HomePage from './HomePage';
import { hasInvalidRequiredInput } from '../common/domChecks';

const EMAIL_INPUT = 'login-email-input';
const PASSWORD_INPUT = 'login-password-input';
const FORGOT_PASSWORD = 'login-forgot-password-link';
const REGISTER_LINK = 'login-register-link';
const SUBMIT_BUTTON = 'login-submit-button';
const GOOGLE_BUTTON = 'login-google-button';
const HOME_MARKER = 'home-welcome';
const LOGIN_FEEDBACK = 'login-feedback';
const FEEDBACK_ACCEPT = 'dialog-accept-button';

/**
 * Page Object for the Login form. Constructing this object waits until the
 * email input is visible.
 */
export default class LoginPage extends BasePage {
  constructor() {
    super();
    this.byTestId(EMAIL_INPUT).should('be.visible');
  }

  // ── Assertions / queries ─────────────────────────────────────────────────

  assertEmailInputVisible() {
    this.byTestId(EMAIL_INPUT).should('be.visible');
    return this;
  }

  assertPasswordInputVisible() {
    this.byTestId(PASSWORD_INPUT).should('be.visible');
    return this;
  }

  assertForgotPasswordVisible() {
    this.byTestId(FORGOT_PASSWORD).should('be.visible');
    return this;
  }

  assertRegisterLinkVisible() {
    this.byTestId(REGISTER_LINK).should('be.visible');
    return this;
  }

  assertGoogleLoginVisible() {
    this.byTestId(GOOGLE_BUTTON).should('be.visible');
    return this;
  }

  assertHomeVisible() {
    this.byTestId(HOME_MARKER).should('be.visible');
    return this;
  }

  emailValue() {
    return this.byTestId(EMAIL_INPUT).invoke('val');
  }

  /** Yields (Cypress-chainable) true when a login error or validation feedback is showing. */
  hasLoginErrorOrValidation() {
    return cy.get('body').then(($body) => {
      return $body.find(`[data-testid="${LOGIN_FEEDBACK}"]:visible`).length > 0
        || hasInvalidRequiredInput($body[0].ownerDocument);
    });
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  enterEmail(email) {
    this.replaceText(this.byTestId(EMAIL_INPUT), email);
    return this;
  }

  enterPassword(password) {
    this.replaceText(this.byTestId(PASSWORD_INPUT), password);
    return this;
  }

  /** Submits the email/password login form and stays on this page object. */
  submitLogin() {
    this.clickTestId(SUBMIT_BUTTON);
    return this;
  }

  /** Fills both fields and submits the email/password login form. */
  login(email, password) {
    this.enterEmail(email);
    this.enterPassword(password);
    return this.submitLogin();
  }

  /** Waits until the authenticated Home screen is visible and returns its page object. */
  waitForHome() {
    cy.get('body', { timeout: 30000 }).should(($body) => {
      const reachedHome = $body.find(`[data-testid="${HOME_MARKER}"]:visible`).length > 0;
      const failed = $body.find(`[data-testid="${LOGIN_FEEDBACK}"]:visible`).length > 0
        || hasInvalidRequiredInput($body[0].ownerDocument);
      if (!reachedHome && !failed) {
        throw new Error('Login did not reach Home or show feedback before timeout');
      }
    });
    cy.get('body').then(($body) => {
      if ($body.find(`[data-testid="${HOME_MARKER}"]`).length === 0) {
        throw new Error('Login did not reach Home before timeout. Check account credentials in ACCOUNTS_FILE.');
      }
    });
    return new HomePage();
  }

  /** Waits until the login attempt is rejected by UI validation or an error message. */
  waitForLoginFailure() {
    cy.get('body', { timeout: 30000 }).should(($body) => {
      const hasFailure = $body.find(`[data-testid="${LOGIN_FEEDBACK}"]:visible`).length > 0
        || hasInvalidRequiredInput($body[0].ownerDocument);
      const emailPresent = $body.find(`[data-testid="${EMAIL_INPUT}"]`).length > 0;
      if (!(hasFailure && emailPresent)) {
        throw new Error('Login was not rejected before timeout');
      }
    });
    return this;
  }

  closeLoginFeedbackIfPresent() {
    cy.get('body').then(($body) => {
      if ($body.find(`[data-testid="${FEEDBACK_ACCEPT}"]:visible`).length > 0) {
        this.clickTestId(FEEDBACK_ACCEPT);
      }
    });
    return this;
  }

  /**
   * Starts the Google provider flow without requiring credentials. The flow is
   * considered started when `window.open` is called or the current page URL
   * or body contains a Google/Firebase identity marker.
   */
  clickGoogleLoginStartsProvider() {
    cy.window().then((win) => cy.stub(win, 'open').as('googleProviderWindowOpen'));
    this.clickTestId(GOOGLE_BUTTON);
    return cy.get('@googleProviderWindowOpen').then((stub) => {
      if (stub.called) {
        return true;
      }
      return cy.url().then((url) =>
        cy.get('body').then(($body) => {
          const lowerUrl = url.toLowerCase();
          const lowerBody = $body.text().toLowerCase();
          return (
            lowerUrl.includes('google') ||
            lowerUrl.includes('firebase') ||
            lowerUrl.includes('identitytoolkit') ||
            lowerBody.includes('google') ||
            lowerBody.includes('firebase')
          );
        })
      );
    });
  }

  /** Clicks "Don't have an account? Sign Up" and waits for the Register form. */
  clickRegisterLink() {
    this.clickTestId(REGISTER_LINK);
    return new RegisterPage();
  }
}
