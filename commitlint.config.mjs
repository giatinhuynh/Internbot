export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 72],
    "body-max-line-length": [2, "always", 72],
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "refactor", "chore", "test", "docs", "perf", "ci"],
    ],
    "subject-empty": [2, "never"],
    "type-empty": [2, "never"],
  },
};
