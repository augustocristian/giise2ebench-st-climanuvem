package epigijon.climanuvem.e2e.functional.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.util.List;

/**
 * Page Object for the Register form.
 * <p>
 * Constructing this object waits until the username input is visible.
 */
public class RegisterPage extends BasePage {

    private static final By USERNAME_INPUT         = testId("register-username-input");
    private static final By EMAIL_INPUT            = testId("register-email-input");
    private static final By PASSWORD_INPUT         = testId("register-password-input");
    private static final By CONFIRM_PASSWORD_INPUT = testId("register-confirm-password-input");
    private static final By ALL_INPUTS             = By.cssSelector("input");
    private static final By LOGIN_LINK             = testId("register-login-link");
    private static final By SUBMIT_BUTTONS         = testId("register-submit-button");
    private static final By HOME_MARKER            = testId("home-welcome");
    private static final By VERIFY_EMAIL_DIALOG    = testId("register-feedback");
    private static final By FEEDBACK_TITLE         = By.cssSelector(
            "[data-testid='register-feedback'] [data-testid='dialog-title']");
    private static final By REGISTER_FEEDBACK      = testId("register-feedback");
    private final String frontendUrl;

    public RegisterPage(WebDriver driver, String frontendUrl) {
        super(driver);
        this.frontendUrl = frontendUrl;
        waitVisible(USERNAME_INPUT);
    }

    // ── Queries ───────────────────────────────────────────────────────────────

    public boolean isUsernameInputPresent()        { return isPresent(USERNAME_INPUT) || visibleInputCount() >= 1; }
    public boolean isEmailInputPresent()           { return isPresent(EMAIL_INPUT) || visibleInputCount() >= 2; }
    public boolean isPasswordInputPresent()        { return isPresent(PASSWORD_INPUT) || visibleInputCount() >= 3; }
    public boolean isConfirmPasswordInputPresent() { return isPresent(CONFIRM_PASSWORD_INPUT) || visibleInputCount() >= 4; }
    public boolean isLoginLinkPresent()            { return isPresent(LOGIN_LINK);             }
    public boolean isHomeVisible()                 { return isPresent(HOME_MARKER);            }
    public boolean isVerificationDialogVisible()   {
        return isVisible(VERIFY_EMAIL_DIALOG) && visibleText(FEEDBACK_TITLE).contains("Successful");
    }

    public boolean hasRegisterErrorOrValidation() {
        boolean errorDialog = isVisible(REGISTER_FEEDBACK) && visibleText(FEEDBACK_TITLE).trim().equals("Error");
        return errorDialog || hasInvalidRequiredInput();
    }

    // ── Actions ───────────────────────────────────────────────────────────────

    public RegisterPage enterUsername(String username) {
        fillElement(inputAt(0, USERNAME_INPUT), username);
        return this;
    }

    /** Current value of the username field (the input caps its length at 20 characters). */
    public String getUsernameValue() {
        return waitVisible(USERNAME_INPUT).getAttribute("value");
    }

    public RegisterPage enterEmail(String email) {
        fillElement(inputAt(1, EMAIL_INPUT), email);
        return this;
    }

    public RegisterPage enterPassword(String password) {
        fillElement(inputAt(2, PASSWORD_INPUT), password);
        return this;
    }

    public RegisterPage enterConfirmPassword(String password) {
        fillElement(inputAt(3, CONFIRM_PASSWORD_INPUT), password);
        return this;
    }

    public RegisterPage submitRegister() {
        clickElement(lastVisibleSubmitButton());
        return this;
    }

    public RegisterPage register(String username, String email, String password, String confirmPassword) {
        enterUsername(username);
        enterEmail(email);
        enterPassword(password);
        enterConfirmPassword(confirmPassword);
        return submitRegister();
    }

    public HomePage waitForHome() {
        waitVisible(HOME_MARKER);
        return new HomePage(driver, frontendUrl);
    }

    public RegisterPage waitForVerificationDialog() {
        waitVisible(VERIFY_EMAIL_DIALOG);
        return this;
    }

    public RegisterPage waitForRegisterFailure() {
        waitUntil(webDriver -> hasRegisterErrorOrValidation() && isUsernameInputPresent());
        return this;
    }

    /** Navigates back to the Login form. */
    public LoginPage clickLoginLink() {
        click(LOGIN_LINK);
        return new LoginPage(driver, frontendUrl);
    }

    private WebElement lastVisibleSubmitButton() {
        return wait.until(webDriver -> {
            List<WebElement> buttons = driver.findElements(SUBMIT_BUTTONS);
            for (int i = buttons.size() - 1; i >= 0; i--) {
                WebElement button = buttons.get(i);
                if (button.isDisplayed()) {
                    return button;
                }
            }
            return null;
        });
    }

    private WebElement inputAt(int index, By preferredLocator) {
        return wait.until(webDriver -> {
            List<WebElement> preferred = driver.findElements(preferredLocator);
            for (WebElement input : preferred) {
                if (input.isDisplayed()) {
                    return input;
                }
            }

            List<WebElement> visibleInputs = visibleInputs();
            return visibleInputs.size() > index ? visibleInputs.get(index) : null;
        });
    }

    private int visibleInputCount() {
        return visibleInputs().size();
    }

    private List<WebElement> visibleInputs() {
        List<WebElement> inputs = driver.findElements(ALL_INPUTS);
        inputs.removeIf(input -> !input.isDisplayed());
        return inputs;
    }
}
