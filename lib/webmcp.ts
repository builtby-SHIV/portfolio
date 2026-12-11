/* WebMCP: read-only tools an in-browser AI agent can call on any page.
 * Returned as an inline script (so it runs without waiting for the JS bundle
 * and static scanners can see it). Uses document.modelContext, falling back to
 * navigator.modelContext for Chrome < 152. Tools read the Markdown twins. */

export function webMcpScript({ projects, posts }: { projects: string[]; posts: string[] }) {
  const tools = `[
    {
      name: "get_profile",
      description: "Get Shiv's profile as Markdown: intro, contact links, toolkit, projects and articles.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: function () { return md("/index.md"); }
    },
    {
      name: "list_projects",
      description: "List Shiv's projects with a one-line summary and a link to each write-up.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: function () { return md("/projects.md"); }
    },
    {
      name: "get_project",
      description: "Get one project's write-up as Markdown: description, tech, source code link, components and how it works.",
      inputSchema: {
        type: "object",
        properties: { slug: { type: "string", enum: PROJECTS, description: "Project slug" } },
        required: ["slug"]
      },
      annotations: { readOnlyHint: true },
      execute: function (input) { return md("/projects/" + encodeURIComponent(input.slug) + ".md"); }
    },
    {
      name: "list_posts",
      description: "List Shiv's articles (distributed systems, storage engines, backend) with dates and summaries.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: function () { return md("/blogs.md"); }
    },
    {
      name: "get_post",
      description: "Get the full text of one of Shiv's articles as Markdown.",
      inputSchema: {
        type: "object",
        properties: { slug: { type: "string", enum: POSTS, description: "Article slug" } },
        required: ["slug"]
      },
      annotations: { readOnlyHint: true },
      execute: function (input) { return md("/blogs/" + encodeURIComponent(input.slug) + ".md"); }
    },
    {
      name: "search_site",
      description: "Search Shiv's profile, projects and articles for a word or phrase. Returns matching sections as Markdown.",
      inputSchema: {
        type: "object",
        properties: { query: { type: "string", description: "Word or phrase to look for" } },
        required: ["query"]
      },
      annotations: { readOnlyHint: true },
      execute: function (input) {
        var q = String(input.query || "").toLowerCase();
        return md("/llms-full.txt").then(function (text) {
          var hits = text.split(/\\n(?=# )/).filter(function (s) { return s.toLowerCase().indexOf(q) !== -1; });
          if (!hits.length) return "No matches for \\"" + input.query + "\\".";
          return hits.slice(0, 5).map(function (s) { return s.slice(0, 1500); }).join("\\n\\n---\\n\\n");
        });
      }
    }
  ]`;

  return `(function () {
  var mc = document.modelContext || navigator.modelContext;
  if (!mc || typeof mc.registerTool !== "function" || window.__webmcp) return;
  window.__webmcp = true;
  var PROJECTS = ${JSON.stringify(projects)};
  var POSTS = ${JSON.stringify(posts)};
  function md(path) {
    return fetch(path, { headers: { Accept: "text/markdown" } }).then(function (r) {
      if (!r.ok) throw new Error("Not found: " + path);
      return r.text();
    });
  }
  ${tools}.forEach(function (tool) {
    try {
      var p = mc.registerTool(tool);
      if (p && p.catch) p.catch(function (e) { console.warn("WebMCP: " + tool.name, e); });
    } catch (e) { console.warn("WebMCP: " + tool.name, e); }
  });
})();`;
}
