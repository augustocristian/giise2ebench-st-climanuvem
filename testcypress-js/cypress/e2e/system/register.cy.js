// Cypress system spec for account creation, derived from the same Base
// Choice table as testselenium-java's TestRegisterSystem and structured in
// the same five tests.
import { onWelcomePage, deleteFirebaseAccountIfConfigured } from '../../support/flows';
import { loginAccount } from '../../support/common/testAccounts';

const VALID_USERNAME_20 = 'usuarioPrueba1234567';
const USERNAME_2 = 'ab';
const USERNAME_21 = 'usuarioPrueba12345678';
const VALID_PASSWORD = 'Test12';
const PASSWORD_5 = 'Test1';
const PASSWORD_NO_UPPERCASE = 'test12';
const PASSWORD_NO_NUMBER = 'Testaa';
const DIFFERENT_CONFIRM_PASSWORD = 'Other1';

function openRegisterPage() {
  return onWelcomePage().clickLoginButton().clickRegisterLink();
}

function uniqueRegisterEmail() {
  return `climanuvem.test+${Date.now()}@${Cypress.env('REGISTER_EMAIL_DOMAIN')}`;
}

function assertRegistrationRejected(username, email, password, confirmPassword) {
  const registerPage = openRegisterPage().register(username, email, password, confirmPassword);
  registerPage.waitForRegisterFailure().hasRegisterErrorOrValidation().should('eq', true);
}

describe('Register system', () => {
  it('RG-01 BASE - Valid account data creates the account', () => {
    const email = uniqueRegisterEmail();

    const registerPage = openRegisterPage()
      .register(VALID_USERNAME_20, email, VALID_PASSWORD, VALID_PASSWORD)
      .waitForVerificationDialog();

    registerPage.isVerificationDialogVisible().should('eq', true);
    deleteFirebaseAccountIfConfigured(email, VALID_PASSWORD);
  });

  it('RG-02 2 - Username and email validation errors are rejected', () => {
    const existingAccount = loginAccount();

    // Empty username
    assertRegistrationRejected('', uniqueRegisterEmail(), VALID_PASSWORD, VALID_PASSWORD);
    // Two-character username
    assertRegistrationRejected(USERNAME_2, uniqueRegisterEmail(), VALID_PASSWORD, VALID_PASSWORD);
    // Invalid email
    assertRegistrationRejected(VALID_USERNAME_20, 'invalid-email', VALID_PASSWORD, VALID_PASSWORD);
    // Email already in use
    assertRegistrationRejected(VALID_USERNAME_20, existingAccount.email, VALID_PASSWORD, VALID_PASSWORD);
  });

  it('RG-03 3 - Password and confirmation validation errors are rejected', () => {
    // Empty password
    assertRegistrationRejected(VALID_USERNAME_20, uniqueRegisterEmail(), '', '');
    // Five-character password
    assertRegistrationRejected(VALID_USERNAME_20, uniqueRegisterEmail(), PASSWORD_5, PASSWORD_5);
    // Non-matching password confirmation
    assertRegistrationRejected(VALID_USERNAME_20, uniqueRegisterEmail(), VALID_PASSWORD, DIFFERENT_CONFIRM_PASSWORD);
  });

  it('RG-04 2b - The username field caps its value at 20 characters', () => {
    openRegisterPage().enterUsername(USERNAME_21).getUsernameValue().should('have.length', VALID_USERNAME_20.length);
  });

  it('RG-05 3b - Passwords without an uppercase letter or a number are rejected', function () {
    if (!Cypress.env('PASSWORD_POLICY_ENFORCED')) {
      // The Firebase Auth emulator does not enforce password policies; set PASSWORD_POLICY_ENFORCED=true against a real project.
      this.skip();
    }
    assertRegistrationRejected(VALID_USERNAME_20, uniqueRegisterEmail(), PASSWORD_NO_UPPERCASE, PASSWORD_NO_UPPERCASE);
    assertRegistrationRejected(VALID_USERNAME_20, uniqueRegisterEmail(), PASSWORD_NO_NUMBER, PASSWORD_NO_NUMBER);
  });
});
