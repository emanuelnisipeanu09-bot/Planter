const form = document.getElementById("analyzeForm");
const imageInput = document.getElementById("plantImage");
const result = document.getElementById("result");
const pageLoading = document.getElementById("page-loading");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const file = imageInput.files[0];

  if (!file) {
    alert("Please select an image");
    return;
  }

  const formData = new FormData();

  formData.append("plantImage", file);

  if (pageLoading) pageLoading.style.display = "flex";
  result.innerHTML = "";

  try {
    const response = await fetch("/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Analysis failed");
    }

    // Build a friendly, structured result using the JSON analysis
    const analysis = data.analysis || {};
    const score = data.score ?? analysis.score ?? null;

    const plantName = analysis.plant || "Unknown";
    const health =
      analysis.health_summary || analysis.raw || "No summary provided";
    const diseases = Array.isArray(analysis.diseases) ? analysis.diseases : [];
    const causes = Array.isArray(analysis.causes) ? analysis.causes : [];
    const recommendations = Array.isArray(analysis.recommendations)
      ? analysis.recommendations
      : [];

    result.innerHTML = `
      <div class="card">
        <div class="card-body">
          <div class="row">
            <div class="col-md-5 text-center">
              <img src="${data.image}" alt="Uploaded plant" class="img-fluid rounded" />
            </div>
            <div class="col-md-7">
              <h4>${plantName} <small class="text-muted">analysis</small></h4>
              ${
                score !== null
                  ? `
                <div class="mb-3">
                  <label class="form-label">Health Score: <strong>${score}</strong></label>
                  <div class="progress" style="height:12px">
                    <div class="progress-bar ${score > 60 ? "bg-success" : score > 30 ? "bg-warning" : "bg-danger"}" role="progressbar" style="width: ${Math.max(0, Math.min(100, score))}%" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100"></div>
                  </div>
                </div>
              `
                  : ""
              }

              <h5>Summary</h5>
              <p>${health}</p>

              ${
                diseases.length
                  ? `
                <h6>Possible diseases</h6>
                <ul>
                  ${diseases.map((d) => `<li>${d.name || d} ${d.confidence ? `(<strong>${d.confidence}%</strong>)` : ""}</li>`).join("")}
                </ul>
              `
                  : ""
              }

              ${
                causes.length
                  ? `
                <h6>Possible causes</h6>
                <ul>${causes.map((c) => `<li>${c}</li>`).join("")}</ul>
              `
                  : ""
              }

              ${
                recommendations.length
                  ? `
                <h6>Recommendations</h6>
                <ul>${recommendations.map((r) => `<li>${r}</li>`).join("")}</ul>
              `
                  : ""
              }

            </div>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    result.innerHTML = `
      <p>Error: ${error.message}</p>
    `;
  } finally {
    if (pageLoading) pageLoading.style.display = "none";
  }
});
