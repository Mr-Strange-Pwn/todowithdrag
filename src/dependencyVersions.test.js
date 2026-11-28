import fs from "fs";
import path from "path";

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));

const fixedVersions = {
  "@babel/traverse": "7.23.2",
  "cipher-base": "1.0.5",
  elliptic: "6.6.1",
  eventsource: "1.1.1",
  "form-data": "2.5.4",
  "gh-pages": "5.0.0",
  "json-schema": "0.4.0",
  "loader-utils": "1.4.1",
  "merge-deep": "3.0.3",
  minimist: "1.2.6",
  pbkdf2: "3.1.3",
  "proxy-addr": "2.0.8",
  "sha.js": "2.4.12",
  "shell-quote": "1.7.3",
  "url-parse": "1.5.8",
  "websocket-driver": "0.7.5",
  "ansi-html": "0.0.8",
  "ansi-regex": "5.0.1",
  async: "2.6.4",
  "body-parser": "1.20.9",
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

const collectEntries = (dependencies, name, found = []) => {
  if (!dependencies) return found;
  Object.keys(dependencies).forEach((key) => {
    const entry = dependencies[key];
    if (key === name) found.push(entry);
    collectEntries(entry.dependencies, name, found);
  });
  return found;
};

describe("security dependency versions", () => {
  const lock = readJson("package-lock.json");
  const manifest = readJson("package.json");

  test.each(Object.entries(fixedVersions))(
    "%s is pinned to at least %s in the lockfile",
    (name, minimum) => {
      const entries = collectEntries(lock.dependencies, name);
      expect(entries.length).toBeGreaterThan(0);
      const topLevel = lock.dependencies[name];
      expect(topLevel).toBeDefined();
      expect(compareVersions(topLevel.version, minimum)).toBeGreaterThanOrEqual(
        0
      );
    }
  );

  test("gh-pages direct dependency is bumped in package.json", () => {
    expect(manifest.dependencies["gh-pages"]).toBe("^5.0.0");
  });

  test("no ansi-regex 5.0.0 copy remains in the dependency tree", () => {
    const vulnerable = collectEntries(lock.dependencies, "ansi-regex").filter(
      (entry) => entry.version === "5.0.0"
    );
    expect(vulnerable).toEqual([]);
  });
});
