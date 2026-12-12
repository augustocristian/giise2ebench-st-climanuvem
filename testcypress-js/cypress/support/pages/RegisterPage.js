import BasePage from './BasePage';
import LoginPage from './LoginPage';
import HomePage from './HomePage';
import { hasInvalidRequiredInput } from '../common/domChecks';

const USERNAME_INPUT = 'register-username-input';
const EMAIL_INPUT = 'register-email-input';
const PASSWORD_INPUT = 'register-password-input';
const CONFIRM_PASSWORD_INPUT = 'register-confirm-password-input';
const LOGIN_LINK = 'register-login-link';
const SUBMIT_BUTTON = 'register-submit-button';
const HOME_MARKER = 'home-welcome';
const FEEDBACK = 'register-feedback';
const FEEDBACK_TITLE = `[data-testid="${FEEDBACK}"] [data-testid="dialog-title"]`;

/**
 * Page Object for the Register form. Constructing this object waits until
 * the username input is visible.
 */
export default class RegisterPage extends BasePage {
  constructor() {
    super();
    this.byTestId(USERNAME_INPUT).should('be.visible');
  }

  // ── Assertions / queries ─────────────────────────────────────────────────

  assertUsernameInputVisible() {
    this.byTestId(USERNAME_INPUT).should('be.visible');
    return this;
  }

  assertEmailInputVisible() {
    this.byTestId(EMAIL_INPUT).should('be.visible');
    return this;
  }

  assertPasswordInputVisible() {
    this.byTestId(PASSWORD_INPUT).should('be.visible');
    return this;
  }

  assertConfirmPasswordInputVisible() {
    this.byTestId(CONFIRM_PASSWORD_INPUT).should('be.visible');
    return this;
  }

  assertLoginLinkVisible() {
    this.byTestId(LOGIN_LINK).should('be.visible');
    return this;
  }

  /** Yields (Cypress-chainable) true when the success dialog is showing. */
  isVerificationDialogVisible() {
    return cy.get('body').then(($body) => {
      return $body.find(`${FEEDBACK_TITLE}:visible`).text().includes('Successful');
    });
  }

  /** Yields (Cypress-chainable) true when an error dialog or native validation feedback is showing. */
  hasRegisterErrorOrValidation() {
    return cy.get('body').then(($body) => {
      const title = $body.find(`${FEEDBACK_TITLE}:visible`).text().trim();
      return title === 'Error' || hasInvalidRequiredInput($body[0].ownerDocument);
    });
  }

  /** Yields the current value of the username input. */
  getUsernameValue() {
    return this.byTestId(USERNAME_INPUT).invoke('val');
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  enterUsername(username) {
    this.replaceText(this.byTestId(USERNAME_INPUT), username);
    return this;
  }

  enterEmail(email) {
    this.replaceText(this.byTestId(EMAIL_INPUT), email);
    return this;
  }

  enterPassword(password) {
    this.replaceText(this.byTestId(PASSWORD_INPUT), password);
    return this;
  }

  enterConfirmPassword(password) {
    this.replaceText(this.byTestId(CONFIRM_PASSWORD_INPUT), password);
    return this;
  }

  submitRegister() {
    return this.clickTestId(SUBMIT_BUTTON);
  }

  register(username, email, password, confirmPassword) {
    this.enterUsername(username);
    this.enterEmail(email);
    this.enterPassword(password);
    this.enterConfirmPassword(confirmPassword);
    return this.submitRegister();
  }

  waitForHome() {
    this.byTestId(HOME_MARKER).should('be.visible');
    return new HomePage();
  }

  waitForVerificationDialog() {
    cy.get(FEEDBACK_TITLE, { timeout: 30000 }).filter(':visible').should('contain.text', 'Successful');
    return this;
  }

  waitForRegisterFailure() {
    cy.get('body', { timeout: 30000 }).should(($body) => {
      const title = $body.find(`${FEEDBACK_TITLE}:visible`).text().trim();
      const hasFailure = title === 'Error' || hasInvalidRequiredInput($body[0].ownerDocument);
      const usernamePresent = $body.find(`[data-testid="${USERNAME_INPUT}"]`).length > 0;
      if (!(hasFailure && usernamePresent)) {
        throw new Error('Registration was not rejected before timeout');
      }
    });
    return this;
  }

  /** Navigates back to the Login form. */
  clickLoginLink() {
    this.clickTestId(LOGIN_LINK);
    return new LoginPage();
  }
}
