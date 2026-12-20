const { copyFileSync, writeFileSync } = require("node:fs");

copyFileSync("build/index.html", "build/404.html");
writeFileSync("build/.nojekyll", "");
