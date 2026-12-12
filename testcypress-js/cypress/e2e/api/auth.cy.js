// API spec for authentication enforcement, mirroring testselenium-java's
// TestApiAuth:
//   GET    /api/v1/test             — requires a Bearer token (test mode only)
//   GET/POST/DELETE /api/v1/analyses and GET/PATCH/DELETE /api/v1/analyses/{id}
// Missing Authorization header -> HTTP 401 NOT_AUTHENTICATED with
// WWW-Authenticate: Bearer. There is deliberately no invalid-token spec: the
// suite runs against TEST_MODE=true, where the backend accepts any Bearer token.
import { getStatusAuth, getJsonAuth, requestNoAuth, expectProblem, analysisUrl, rootUrl } from '../../support/apiClient';

describe('API: auth', () => {
  it('AU-01 GET /api/v1/test without Authorization header returns HTTP 401', () => {
    requestNoAuth('GET', rootUrl('/test')).then((response) => {
      expectProblem(response, 401, 'NOT_AUTHENTICATED');
      expect(response.headers['www-authenticate']).to.match(/bearer/i);
    });
  });

  it('AU-02 GET /api/v1/test with the test token returns HTTP 200 and user info', () => {
    getStatusAuth(rootUrl('/test')).should('eq', 200);
    getJsonAuth(rootUrl('/test')).then((body) => {
      expect(body).to.have.property('message', 'Test successful');
      expect(body).to.have.property('user');
    });
  });

  it('AU-03 GET /api/v1/analyses without Authorization header returns HTTP 401', () => {
    requestNoAuth('GET', analysisUrl('')).then((response) => expectProblem(response, 401, 'NOT_AUTHENTICATED'));
  });

  it('AU-04 POST /api/v1/analyses without Authorization header returns HTTP 401', () => {
    requestNoAuth('POST', analysisUrl('')).then((response) => expectProblem(response, 401, 'NOT_AUTHENTICATED'));
  });

  it('AU-05 GET /api/v1/analyses/{id} without Authorization header returns HTTP 401', () => {
    requestNoAuth('GET', analysisUrl('/1')).then((response) => expectProblem(response, 401, 'NOT_AUTHENTICATED'));
  });

  it('AU-06 PATCH /api/v1/analyses/{id} without Authorization header returns HTTP 401', () => {
    requestNoAuth('PATCH', analysisUrl('/1'), { status: 'cancelled' }).then((response) =>
      expectProblem(response, 401, 'NOT_AUTHENTICATED')
    );
  });

  it('AU-07 DELETE /api/v1/analyses/{id} and DELETE /api/v1/analyses without Authorization header return HTTP 401', () => {
    requestNoAuth('DELETE', analysisUrl('/1')).then((response) => expectProblem(response, 401, 'NOT_AUTHENTICATED'));
    requestNoAuth('DELETE', analysisUrl('')).then((response) => expectProblem(response, 401, 'NOT_AUTHENTICATED'));
  });
});
