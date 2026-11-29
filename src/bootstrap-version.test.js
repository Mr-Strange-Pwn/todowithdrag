const fs = require("fs");
const path = require("path");

describe("Bootstrap dependency", () => {
  it("uses the maintained v5.3.9 stylesheet imported by App", () => {
    const bootstrapDir = path.dirname(
      require.resolve("bootstrap/package.json")
    );
    const bootstrapPackage = JSON.parse(
      fs.readFileSync(path.join(bootstrapDir, "package.json"), "utf8")
    );
    const appSource = fs.readFileSync(path.join(__dirname, "App.js"), "utf8");

    expect(bootstrapPackage.version).toBe("5.3.9");
    expect(appSource).toMatch(
      /import\s+["']bootstrap\/dist\/css\/bootstrap\.min\.css["'];/
    );

    const stylesheet = fs.readFileSync(
      path.join(bootstrapDir, "dist/css/bootstrap.min.css"),
      "utf8"
    );
    // Bootstrap 5 exposes its design tokens as CSS custom properties.
    expect(stylesheet).toContain("--bs-");
  });
});
