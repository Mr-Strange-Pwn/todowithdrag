import fs from "fs";
import path from "path";

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));

const fixedVersions = {
  "brace-expansion": "1.1.18",
  braces: "3.0.3",
  "browserify-sign": "4.2.2",
  browserslist: "4.28.7",
  compression: "1.8.2",
  "cross-spawn": "6.0.6",
  "decode-uri-component": "0.2.1",
  "dns-packet": "1.3.2",
  flatted: "3.4.2",
  "follow-redirects": "1.14.7",
  "glob-parent": "5.1.2",
  "http-proxy-middleware": "2.0.7",
  ini: "1.3.6",
  "is-svg": "4.3.0",
  "js-yaml": "3.15.2",
  json5: "2.2.2",
  lodash: "4.18.0",
  "lodash.template": "4.18.0",
  minimatch: "3.0.5",
  "node-forge": "1.3.0",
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

describe("security dependency bumps", () => {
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
