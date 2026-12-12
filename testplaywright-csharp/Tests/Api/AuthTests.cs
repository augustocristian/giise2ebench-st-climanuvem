using PlaywrightStClimanuvem.Common;

namespace PlaywrightStClimanuvem.Tests.Api;

/// <summary>
/// Authentication enforcement: a missing Authorization header yields 401 NOT_AUTHENTICATED with a
/// Bearer challenge. In TEST_MODE any token is accepted, so an invalid token is not exercised.
/// </summary>
[TestFixture]
public class AuthTests : ApiTestBase
{
    [Test(Description = "AU-02 GET /api/v1/test with the test token returns 200 and user info")]
    public async Task TestEndpointWithTokenReturnsUser()
    {
        var response = await GetAsync(ApiUrl("/test"));

        Assert.That(response.Status, Is.EqualTo(200));
        using (Assert.EnterMultipleScope())
        {
            Assert.That(response.Json.GetProperty("message").GetString(), Is.EqualTo("Test successful"));
            Assert.That(response.Json.TryGetProperty("user", out _), Is.True, "Response must contain 'user'");
        }
    }

    [Test(Description = "AU-01 GET /api/v1/test without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task TestEndpointRequiresAuthorization()
    {
        AssertUnauthenticated(await SendAsync("GET", ApiUrl("/test"), auth: false));
    }

    [Test(Description = "AU-03 GET /api/v1/analyses without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task ListRequiresAuthorization()
    {
        AssertUnauthenticated(await SendAsync("GET", ApiUrl("/analyses"), auth: false));
    }

    [Test(Description = "AU-04 POST /api/v1/analyses without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task UploadRequiresAuthorization()
    {
        var response = await UploadAsync(TestImages.Tiny(), "No Auth City", auth: false);

        AssertUnauthenticated(response);
    }

    [Test(Description = "AU-05 GET /api/v1/analyses/{id} without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task GetSingleRequiresAuthorization()
    {
        AssertUnauthenticated(await SendAsync("GET", ApiUrl("/analyses/1"), auth: false));
    }

    [Test(Description = "AU-06 PATCH /api/v1/analyses/{id} without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task PatchRequiresAuthorization()
    {
        var response = await PatchStatusAsync(AnalysisUrl(1), "cancelled", auth: false);

        AssertUnauthenticated(response);
    }

    [Test(Description = "AU-07 DELETE /api/v1/analyses/{id} and DELETE /api/v1/analyses without Authorization return 401")]
    public async Task DeleteRequiresAuthorization()
    {
        AssertUnauthenticated(await SendAsync("DELETE", ApiUrl("/analyses/1"), auth: false));
        AssertUnauthenticated(await SendAsync("DELETE", ApiUrl("/analyses"), auth: false));
    }

    private static void AssertUnauthenticated(ApiResponse response)
    {
        AssertProblem(response, 401, "NOT_AUTHENTICATED");
        Assert.That(response.Header("WWW-Authenticate"), Does.StartWith("Bearer"));
    }
}
