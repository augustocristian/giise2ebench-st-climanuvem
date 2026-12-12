// Base for every Page Object screen class — one per SUT screen, same split as
// testselenium-java's pages/BasePage.java. Cypress's cy.get()/cy.contains() are
// retry-and-wait-until-actionable by default, so the WebDriverWait +
// JS-dispatched-click plumbing that Selenium needed is not reproduced here;
// {force: true} stands in for it on the rare React Native Web element that
// sits outside a real click box.
export default class BasePage {
  /** Visible element(s) carrying the given data-testid (stack navigation keeps earlier screens mounted but hidden). */
  byTestId(id) {
    return cy.get(`[data-testid="${id}"]`).filter(':visible');
  }

  /** Clicks the element with the given test id; returns `this` for chaining. */
  clickTestId(id) {
    this.byTestId(id).last().scrollIntoView().click({ force: true });
    return this;
  }

  /**
   * Clicks the element with the given test id and retries the click until `isNextScreen(document)`
   * is true. On first load the app can render a button before its press handlers are attached, so
   * a single forced click may be silently lost.
   */
  clickTestIdUntil(id, isNextScreen, { attempts = 4, probeMs = 2500 } = {}) {
    const attempt = (remaining) => {
      this.clickTestId(id);
      cy.window({ log: false })
        .then((win) => new Cypress.Promise((resolve) => {
          const started = Date.now();
          const timer = setInterval(() => {
            const reached = isNextScreen(win.document);
            if (reached || Date.now() - started > probeMs) {
              clearInterval(timer);
              resolve(reached);
            }
          }, 100);
        }))
        .then((reached) => {
          if (!reached && remaining > 1) {
            attempt(remaining - 1);
          }
        });
    };
    attempt(attempts);
    return this;
  }

  /** Clears and types into the input with the given test id; returns `this`. */
  fillTestId(id, text) {
    this.replaceText(this.byTestId(id), text);
    return this;
  }

  /** Clears an input and types `text` (cy.type() rejects an empty string, so an empty value only clears). */
  replaceText(chain, text) {
    const cleared = chain.clear({ force: true });
    if (text !== '') {
      cleared.type(text, { force: true });
    }
    return this;
  }

  /** Last *visible* element among all matches of `selector` (mirrors "last visible submit button"). */
  lastVisible(selector) {
    return cy.get(selector).filter(':visible').last();
  }
}
