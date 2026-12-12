// Cypress system spec for the login functionality, derived from the same
// Base Choice table as testselenium-java's TestLoginSystem and structured in
// the same four tests (the last two run once per login account).
import { onWelcomePage, loginAsGuest } from '../../support/flows';
import { loginAccounts, unknownAccount } from '../../support/common/testAccounts';

function assertLoginRejected(loginPage, email, password) {
  loginPage.login(email, password);
  loginPage.waitForLoginFailure().hasLoginErrorOrValidation().should('eq', true);
  loginPage.closeLoginFeedbackIfPresent();
}

describe('Login system', () => {
  it('LG-01 BASE - Guest login reaches Home', () => {
    const home = loginAsGuest();
    home.assertWelcomeMessageVisible();
  });

  it('LG-02 BASE - Google login provider flow is available', () => {
    const login = onWelcomePage().clickLoginButton();
    login.assertGoogleLoginVisible();
    login.clickGoogleLoginStartsProvider().should('eq', true);
  });

  loginAccounts().forEach((account) => {
    describe(`account: ${account.email}`, () => {
      it('LG-03 2 - Existing email with correct password reaches Home', () => {
        const home = onWelcomePage().clickLoginButton().login(account.email, account.password).waitForHome();
        home.assertWelcomeMessageVisible();
      });

      it('LG-04 3 - Invalid email/password login attempts are rejected', () => {
        const unknown = unknownAccount();
        const loginPage = onWelcomePage().clickLoginButton();

        // Existing email with empty password
        assertLoginRejected(loginPage, account.email, '');
        // Unknown email with a password
        assertLoginRejected(loginPage, unknown.email, unknown.password);
        // Empty credentials
        assertLoginRejected(loginPage, '', '');
        // Existing email with incorrect password
        assertLoginRejected(loginPage, account.email, unknown.password);
      });
    });
  });
});
