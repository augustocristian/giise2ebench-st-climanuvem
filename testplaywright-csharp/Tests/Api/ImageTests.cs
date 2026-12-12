namespace PlaywrightStClimanuvem.Tests.Api;

/// <summary>
/// Authenticated image delivery (GET /api/v1/analyses/{id}/image) and the removed public
/// /uploads mount.
/// </summary>
[TestFixture]
public class ImageTests : ApiTestBase
{
    [Test(Description = "IM-01 The owner gets the stored JPEG (image/jpeg, bytes start FF D8 FF)")]
    public async Task OwnerGetsJpeg()
    {
        var id = await CreateAnalysisAsync($"Image City {Unique()}");

        var response = await GetAsync(AnalysisImageUrl(id));

        using (Assert.EnterMultipleScope())
        {
            Assert.That(response.Status, Is.EqualTo(200));
            Assert.That(response.Header("Content-Type"), Does.StartWith("image/jpeg"));
            Assert.That(response.Body.Take(3), Is.EqualTo(new byte[] { 0xFF, 0xD8, 0xFF }), "JPEG magic bytes");
        }
    }

    [Test(Description = "IM-02 The image endpoint without Authorization returns 401 NOT_AUTHENTICATED")]
    public async Task ImageRequiresAuthorization()
    {
        var id = await CreateAnalysisAsync("Image Auth City");

        var response = await GetAsync(AnalysisImageUrl(id), auth: false);

        AssertProblem(response, 401, "NOT_AUTHENTICATED");
    }

    [Test(Description = "IM-03 The image of an unknown analysis returns 404 ANALYSIS_NOT_FOUND")]
    public async Task ImageUnknownIdReturns404()
    {
        var response = await GetAsync(AnalysisImageUrl(NonExistentId));

        AssertProblem(response, 404, "ANALYSIS_NOT_FOUND");
    }

    [Test(Description = "IM-04 The public /uploads static mount no longer exists")]
    public async Task UploadsMountIsGone()
    {
        var response = await GetAsync("/uploads/anything.jpg", auth: false);

        Assert.That(response.Status, Is.EqualTo(404));
    }

    [Test(Description = "IM-05 imageUrl of an analysis is the relative /api/v1/analyses/{id}/image path")]
    public async Task ImageUrlIsRelativePath()
    {
        var id = await CreateAnalysisAsync("Image Url City");

        var response = await GetAsync(AnalysisUrl(id));

        Assert.That(response.Json.GetProperty("imageUrl").GetString(), Is.EqualTo($"/api/v1/analyses/{id}/image"));
    }
}
