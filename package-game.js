import { readFileSync as read, writeFileSync as write } from "node:fs";
const text = (file) => read(file, "utf8");
const css = text("style.css").replace(
  /url\(([^#)]+)\)/g,
  (_, file) =>
    "url(data:" +
    (file.endsWith(".png") ? "image/png" : "font/woff2") +
    ";base64," +
    read(file).toString("base64") +
    ")",
);
const licenses = [
  "peerjs",
  "three",
  "lucide",
  "@fontsource/barlow",
  "@fontsource/barlow-condensed",
  "@fontsource/anton",
]
  .map((n) => n + "\n" + text("node_modules/" + n + "/LICENSE"))
  .join("\n");
write("licenses.txt", licenses);
write(
  "Arena XII.html",
  text("index.html")
    .replace(
      /(materials|extra|trees|platform|meadow|cavern|fabric|wildlife|survivors)\.png/g,
      (file) => "data:image/png;base64," + read(file).toString("base64"),
    )
    .replace(
      '<link rel="stylesheet" href="style.css" />',
      () => "<style>" + css + "</style>",
    )
    .replace(
      '<script src="bundle.js"></script>',
      () =>
        "<script>" +
        text("bundle.js").replaceAll("</script", "<\\/script") +
        "</script><!--\n" +
        licenses.replaceAll("-->", "-- >") +
        "\n-->",
    ),
);
