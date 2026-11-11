import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [".next/**", "node_modules/**", "src/generated/**", "out/**", "tests/**"],
  },
  ...nextVitals,
];

export default config;
