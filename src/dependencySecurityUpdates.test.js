import fs from "fs";
import path from "path";

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));

const fixedVersions = {
  "nth-check": "2.0.1",
  "object-path": "0.11.5",
  "path-to-regexp": "0.1.13",
  picomatch: "2.3.2",
  postcss: "8.5.18",
  qs: "6.5.3",
  semver: "6.3.1",
  "serialize-javascript": "7.0.3",
  ssri: "7.1.1",
  svgo: "2.8.4",
  terser: "4.8.1",
  tmp: "0.2.6",
  tmpl: "1.0.5",
  uuid: "11.1.1",
  "webpack-dev-middleware": "5.3.4",
  ws: "5.2.5",
  y18n: "4.0.1",
};

const compareVersions = (a, b) => {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na !== nb) return na - nb;
  }
  return 0;
};

describe("dependency security updates", () => {
  const lock = readJson("package-lock.json");

  test.each(Object.entries(fixedVersions))(
    "%s is pinned to at least %s in the lockfile",
    (name, minimum) => {
      const entry = lock.dependencies[name];
      expect(entry).toBeDefined();
      expect(compareVersions(entry.version, minimum)).toBeGreaterThanOrEqual(0);
      expect(entry.resolved).toContain(`${name}-${entry.version}.tgz`);
    }
  );
});
