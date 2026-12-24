const markdownIt = require("markdown-it");
const markdownItFootnote = require("markdown-it-footnote");

module.exports = function (eleventyConfig) {
  const md = markdownIt({ html: true }).use(markdownItFootnote);
  eleventyConfig.setLibrary("md", md);

  eleventyConfig.addFilter("dateFormat", function (date, format) {
    const d = new Date(date);
    // Front matter dates are midnight UTC; use UTC getters so the day/month
    // doesn't shift backwards when building in a US timezone.
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const monthsShort = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    if (format === "short") {
      return `${monthsShort[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    } else if (format === "ym") {
      const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
      return `${d.getUTCFullYear()} · ${mm}`;
    } else if (format === "iso") {
      return d.toISOString().split("T")[0];
    } else {
      return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    }
  });

  eleventyConfig.addCollection("essays", function (collectionApi) {
    return collectionApi.getFilteredByTag("essay").filter((item) => {
      const url = item.url;
      const parts = url.split("/").filter(Boolean);
      return parts.length > 2;
    });
  });

  // Tags that are used for Eleventy plumbing rather than as topics.
  const NON_TOPIC_TAGS = new Set(["essay", "all"]);
  const topicsOf = (tags) =>
    (Array.isArray(tags) ? tags : tags ? [tags] : []).filter(
      (t) => !NON_TOPIC_TAGS.has(t)
    );

  eleventyConfig.addFilter("topics", topicsOf);

  // Every topic used by at least one essay, alphabetical.
  eleventyConfig.addCollection("topics", function (collectionApi) {
    const set = new Set();
    for (const item of collectionApi.getFilteredByTag("essay")) {
      topicsOf(item.data.tags).forEach((t) => set.add(t));
    }
    return [...set].sort();
  });

  eleventyConfig.addFilter("withTopic", function (essays, topic) {
    return essays.filter((e) => topicsOf(e.data.tags).includes(topic));
  });

  const stripHtml = (html) =>
    String(html || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  eleventyConfig.addFilter("readingTime", function (html) {
    const words = stripHtml(html).split(" ").filter(Boolean).length;
    return Math.max(1, Math.round(words / 230));
  });

  // First real paragraph of a post (skips image captions), trimmed.
  eleventyConfig.addFilter("excerpt", function (html, maxLength = 180) {
    const paragraphs = String(html || "").match(/<p[^>]*>[\s\S]*?<\/p>/g) || [];
    const text =
      paragraphs.map(stripHtml).find((p) => p.length >= 40) ||
      stripHtml(html);
    if (text.length <= maxLength) return text;
    return text.slice(0, text.lastIndexOf(" ", maxLength)) + "…";
  });

  // Other essays sharing a topic with this one, newest first.
  eleventyConfig.addFilter("related", function (essays, url, tags, limit = 5) {
    const mine = topicsOf(tags);
    return essays
      .filter((e) => e.url !== url)
      .filter((e) => topicsOf(e.data.tags).some((t) => mine.includes(t)))
      .sort((a, b) => b.date - a.date)
      .slice(0, limit);
  });

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/favicon-32x32.png");
  eleventyConfig.addPassthroughCopy("src/_redirects");
  eleventyConfig.addPassthroughCopy("src/robots.txt");

  eleventyConfig.addWatchTarget("src/css/");

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
    },
  };
};
