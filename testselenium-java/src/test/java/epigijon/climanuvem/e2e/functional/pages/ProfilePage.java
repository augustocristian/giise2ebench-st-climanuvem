package epigijon.climanuvem.e2e.functional.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.util.List;

/**
 * Page Object for profile configuration.
 */
public class ProfilePage extends BasePage {

    private static final By PROFILE_TITLE = testId("profile-title");
    private static final By GUEST_PREFS = testId("profile-guest-preferences");
    private static final By USERNAME_SECTION = testId("profile-username-section");
    private static final By DELETE_ACCOUNT = testId("profile-delete-account-button");
    private static final By CONFIRM_DELETE = testId("profile-delete-confirm-button");
    private static final By CANCEL = testId("profile-delete-cancel-button");
    private static final By ACCEPT = testId("dialog-accept-button");
    private static final By USERNAME_INPUT = testId("profile-username-input");
    private static final By SAVE_BUTTON = testId("profile-save-button");
    private static final By STATUS_FEEDBACK = testId("profile-feedback");

    public ProfilePage(WebDriver driver) {
        super(driver);
        waitVisible(PROFILE_TITLE);
    }

    public boolean isGuestPreferencesVisible() {
        return isVisible(GUEST_PREFS);
    }

    public ProfilePage waitForGuestProfile() {
        waitVisible(GUEST_PREFS);
        return this;
    }

    public boolean isUsernameSectionVisible() {
        return isVisible(USERNAME_SECTION);
    }

    public ProfilePage waitForAuthenticatedProfile() {
        waitVisible(USERNAME_SECTION);
        waitVisible(DELETE_ACCOUNT);
        return this;
    }

    public boolean isDeleteAccountVisible() {
        return isVisible(DELETE_ACCOUNT);
    }

    public boolean isDeleteConfirmVisible() {
        return isVisible(CONFIRM_DELETE);
    }

    public ProfilePage chooseLightTheme() {
        return chooseTheme("profile-theme-light", "light");
    }

    public ProfilePage chooseDarkTheme() {
        return chooseTheme("profile-theme-dark", "dark");
    }

    public ProfilePage chooseSystemTheme() {
        clickOption("profile-theme-system");
        waitForStoredValue("appTheme", "system");
        return this;
    }

    public ProfilePage chooseEnglishLanguage() {
        clickOption("profile-language-english");
        waitForStoredValue("appLanguage", "en");
        return this;
    }

    public ProfilePage chooseSpanishLanguage() {
        clickOption("profile-language-spanish");
        waitForStoredValue("appLanguage", "es");
        return this;
    }

    public ProfilePage chooseSystemLanguage() {
        clickOption("profile-language-system");
        waitForStoredValue("appLanguage", "system");
        return this;
    }

    public boolean hasStoredTheme(String value) {
        return value.equals(storedValue("appTheme"));
    }

    public boolean hasStoredLanguage(String value) {
        return value.equals(storedValue("appLanguage"));
    }

    public ProfilePage updateUsername(String username) {
        setUsername(username);
        click(SAVE_BUTTON);
        return this;
    }

    public ProfilePage setUsername(String username) {
        WebElement input = visibleUsernameInput();
        fillElement(input, username);
        return this;
    }

    public String currentUsername() {
        return visibleUsernameInput().getAttribute("value");
    }

    public boolean isSaveButtonEnabled() {
        WebElement button = waitVisible(SAVE_BUTTON);
        Object disabled = runScript(
                "var el = arguments[0];"
                        + "var target = el.closest('[role=\"button\"],button,[tabindex]') || el;"
                        + "return target.getAttribute('aria-disabled') === 'true'"
                        + " || target.disabled === true"
                        + " || window.getComputedStyle(target).pointerEvents === 'none';",
                button);
        return !(disabled instanceof Boolean && ((Boolean) disabled));
    }

    public ProfilePage waitForProfileFeedback() {
        waitVisible(STATUS_FEEDBACK);
        return this;
    }

    public ProfilePage closeProfileFeedback() {
        click(ACCEPT);
        wait.until(webDriver -> !isPresent(STATUS_FEEDBACK));
        return this;
    }

    public ProfilePage openDeleteAccountDialog() {
        clickElement(lastVisible(DELETE_ACCOUNT));
        waitVisible(CONFIRM_DELETE);
        return this;
    }

    public ProfilePage cancelDeleteAccount() {
        click(CANCEL);
        wait.until(webDriver -> !isPresent(CONFIRM_DELETE));
        return this;
    }

    private ProfilePage chooseTheme(String optionId, String storedValue) {
        clickOption(optionId);
        waitForStoredValue("appTheme", storedValue);
        return this;
    }

    private void clickOption(String optionTestId) {
        clickElement(waitVisible(testId(optionTestId)));
    }

    private void waitForStoredValue(String key, String expectedValue) {
        waitUntil(webDriver -> expectedValue.equals(storedValue(key)));
    }

    private WebElement visibleUsernameInput() {
        return wait.until(webDriver -> {
            List<WebElement> inputs = driver.findElements(USERNAME_INPUT);
            for (WebElement candidate : inputs) {
                if (candidate.isDisplayed()) {
                    return candidate;
                }
            }
            return null;
        });
    }

    private String storedValue(String key) {
        Object value = runScript("return window.localStorage.getItem(arguments[0]);", key);
        return value == null ? null : value.toString();
    }

    private WebElement lastVisible(By locator) {
        return wait.until(webDriver -> {
            List<WebElement> elements = driver.findElements(locator);
            for (int i = elements.size() - 1; i >= 0; i--) {
                WebElement element = elements.get(i);
                if (element.isDisplayed()) {
                    return element;
                }
            }
            return null;
        });
    }
}
