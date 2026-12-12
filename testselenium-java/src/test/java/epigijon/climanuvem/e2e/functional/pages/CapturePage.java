package epigijon.climanuvem.e2e.functional.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;

/**
 * Page Object for the Capture (image-upload) screen.
 * <p>
 * Constructing this object waits until the "Tomar Foto" card is visible,
 * confirming that the screen has fully mounted.
 */
public class CapturePage extends BasePage {

    private static final By CAMERA_CARD        = testId("capture-camera-card");
    private static final By GALLERY_CARD       = testId("capture-gallery-card");
    private static final By EXPLAINABILITY     = testId("capture-explainability");
    private static final By FORMATS_INFO       = testId("capture-formats-info");
    private static final By PAGE_HEADER        = testId("capture-header");

    public CapturePage(WebDriver driver) {
        super(driver);
        waitVisible(CAMERA_CARD);
    }

    // ── Queries ───────────────────────────────────────────────────────────────

    public boolean isCameraOptionVisible()        { return isPresent(CAMERA_CARD);    }
    public boolean isGalleryOptionVisible()       { return isPresent(GALLERY_CARD);   }
    public boolean isExplainabilityVisible()      { return isPresent(EXPLAINABILITY); }
    public boolean isFormatsInfoVisible()         { return isPresent(FORMATS_INFO);   }
    public boolean isPageHeaderVisible()          { return isPresent(PAGE_HEADER);    }
}
