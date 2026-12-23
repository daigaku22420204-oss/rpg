// マチモンのビルド: Leaflet の CSS とゲームのスクリプトを1つのHTMLにまとめる
//  - dist/index.html      … スマホで開く完全版（ホスティング用）
//  - dist/artifact.html   … claude.ai で試す用
// 使い方: node build.js <leaflet.cssのパス>
const fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(path.join(__dirname, "src", f), "utf8");
const css = fs.readFileSync(process.argv[2], "utf8").replace(/url\(images\/[^)]*\)/g, "none");
const js = ["gsimap.js", "data.js", "sprite.js", "mapdraw.js", "game.js"].map(rd).join("\n");
const src = rd("shell.html").replace("/*LEAFLET_CSS*/", () => css)
  .replace("<!--GAME_SCRIPT-->", () => "<script>\n" + js.replace(/<\/script/gi, "<\\/script") + "\n</script>");
fs.mkdirSync(path.join(__dirname, "dist"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "dist/artifact.html"), src);
const cut = src.indexOf('<div id="app">');
const full = '<!doctype html><html lang="ja"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<meta name="theme-color" content="#1c2738">' + src.slice(0, cut) +
  '</head><body>' + src.slice(cut) + '</body></html>';
fs.writeFileSync(path.join(__dirname, "dist/index.html"), full);
console.log("built", full.length);
