// API spec for the analysis image endpoint, mirroring testselenium-java's
// TestApiImage:
//   GET /api/v1/analyses/{id}/image — authenticated JPEG of the analysis
//   GET /uploads/...                — the old public static mount is gone
import { createAnalysis, getAuth, getBinaryAuth, requestNoAuth, expectProblem, analysisUrl, legacyUrl } from '../../support/apiClient';

const NON_EXISTENT_ID = 2147483647;

describe('API: image', () => {
  it('IM-01 GET /api/v1/analyses/{id}/image returns the JPEG for its owner', () => {
    createAnalysis('Image Owner City').then((analysisId) => {
      getBinaryAuth(analysisUrl(`/${analysisId}/image`)).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.headers['content-type']).to.include('image/jpeg');
        const body = String(response.body);
        expect(body.length).to.be.greaterThan(3);
        expect([0, 1, 2].map((i) => body.charCodeAt(i) & 0xff)).to.deep.eq([0xff, 0xd8, 0xff]);
      });
    });
  });

  it('IM-02 GET /api/v1/analyses/{id}/image without Authorization returns HTTP 401 NOT_AUTHENTICATED', () => {
    createAnalysis('Image NoAuth City').then((analysisId) => {
      requestNoAuth('GET', analysisUrl(`/${analysisId}/image`)).then((response) =>
        expectProblem(response, 401, 'NOT_AUTHENTICATED')
      );
    });
  });

  it('IM-03 GET /api/v1/analyses/{id}/image returns HTTP 404 ANALYSIS_NOT_FOUND for an unknown id', () => {
    getAuth(analysisUrl(`/${NON_EXISTENT_ID}/image`)).then((response) =>
      expectProblem(response, 404, 'ANALYSIS_NOT_FOUND')
    );
  });

  it('IM-04 the public /uploads mount no longer exists: GET /uploads/anything.jpg returns HTTP 404', () => {
    requestNoAuth('GET', legacyUrl('/uploads/anything.jpg')).its('status').should('eq', 404);
  });

  it('IM-05 imageUrl is the relative path /api/v1/analyses/{id}/image', () => {
    createAnalysis('Image Url City').then((analysisId) => {
      getAuth(analysisUrl(`/${analysisId}`)).then((response) => {
        expect(response.body).to.have.property('imageUrl', `/api/v1/analyses/${analysisId}/image`);
      });
    });
  });
});
