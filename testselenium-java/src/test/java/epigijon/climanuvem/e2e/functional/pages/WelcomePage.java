package epigijon.climanuvem.e2e.functional.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;

/**
 * Page Object for the Welcome (root) screen — the first page any visitor sees.
 * <p>
 * Constructing this object waits until the anonymous-login button is visible,
 * which guarantees the React bundle has fully mounted before any assertion runs.
 */
public class WelcomePage extends BasePage {

    private static final By GUEST_BUTTON  = testId("welcome-guest-button");
    private static final By LOGIN_BUTTON  = testId("welcome-login-button");
    private static final By APP_TITLE     = testId("welcome-title");
    private static final By TAGLINE       = testId("welcome-tagline");
    private final String frontendUrl;

    public WelcomePage(WebDriver driver, String frontendUrl) {
        super(driver);
        this.frontendUrl = frontendUrl;
        waitVisible(GUEST_BUTTON);
    }

    // ── Queries ───────────────────────────────────────────────────────────────

    public boolean isAppTitleVisible()        { return isPresent(APP_TITLE);    }
    public boolean isTaglineVisible()         { return isPresent(TAGLINE);      }
    public boolean isLoginButtonPresent()     { return isPresent(LOGIN_BUTTON); }
    public boolean isGuestButtonPresent()     { return isPresent(GUEST_BUTTON); }
    public boolean isHomeVisible()            { return isPresent(testId("home-welcome")); }

    // ── Actions ───────────────────────────────────────────────────────────────

    /** Clicks "Log In" and waits for the Login form to appear. */
    public LoginPage clickLoginButton() {
        click(LOGIN_BUTTON);
        return new LoginPage(driver, frontendUrl);
    }

    /**
     * Clicks "Continue as guest", which triggers Firebase anonymous auth,
     * and waits for the Home screen to mount.
     */
    public HomePage clickAnonymousLogin() {
        click(GUEST_BUTTON);
        return new HomePage(driver, frontendUrl);
    }
}
