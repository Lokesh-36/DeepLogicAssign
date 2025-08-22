const express = require("express");
const https = require("https");

const app = express();

function fetchHTML(callback) {
  const url = "https://time.com/";
  https.get(url, (res) => {
    let data = "";
    res.on("data", (chunk) => (data += chunk));
    res.on("end", () => callback(null, data));
  }).on("error", (err) => callback(err, null));
}

function extractStories(html) {
  const stories = [];
  const seen = new Set();
  const regex = /<a[^>]+href="(https?:\/\/time\.com\/\d{7,}[^"])"[^>]>(.*?)<\/a>/gi;

  let match;
  while ((match = regex.exec(html)) !== null && stories.length < 6) {
    let link = match[1];
    let title = match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!seen.has(link) && title.length > 5) {
      stories.push({ title, link: link.endsWith("/") ? link : link + "/" });
      seen.add(link);
    }
  }
  return stories;
}

app.get("/getTimeStories", (req, res) => {
  fetchHTML((err, html) => {
    if (err) {
      return res.status(502).json({ error: "Failed to fetch time.com" });
    }
    const stories = extractStories(html);
    res.json(stories);
  });
});

app.listen(3000, () => {
  console.log("Server running at port 3000");
});
