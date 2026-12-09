(function () {
  if (!window.isSecureContext) return;

  if ("modelContext" in document) {
    registerTools(document.modelContext);
    return;
  }

  // The polyfill needs these (Safari 17.4+, Firefox 124+, Chrome 119+).
  // Skip it on older browsers rather than throw during page load.
  const polyfillSupported =
    typeof Promise.withResolvers === "function" &&
    typeof AbortSignal !== "undefined" &&
    typeof AbortSignal.any === "function" &&
    typeof Object.hasOwn === "function" &&
    typeof WeakRef === "function";
  if (!polyfillSupported) return;

  const polyfill = document.createElement("script");
  polyfill.src = "assets/js/webmcp-polyfill.js";
  polyfill.onload = () => {
    if (document.modelContext) registerTools(document.modelContext);
  };
  document.head.appendChild(polyfill);
})();

function registerTools(context) {
  if (typeof context?.registerTool !== "function") return;

  const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

  const SOCIAL_HOSTS = {
    "x.com": "X",
    "bsky.app": "Bluesky",
    "github.com": "GitHub",
    "linkedin.com": "LinkedIn",
  };

  function getEmail() {
    return typeof window.getContactEmail === "function" ? window.getContactEmail() : "";
  }

  function getSocialLinks() {
    return [...document.querySelectorAll("#top a[href^='http']")].map((a) => {
      const host = new URL(a.href).hostname.replace(/^www\./, "");
      return { network: SOCIAL_HOSTS[host] || host, url: a.href };
    });
  }

  function getProjects() {
    return [...document.querySelectorAll("#projects article.box")].map((card) => {
      const links = [...card.querySelectorAll("h4 a")];
      const live = links.find((a) => text(a).toLowerCase() === "live");
      const repo = links.find((a) => text(a).toLowerCase() === "github");
      return {
        name: text(card.querySelector("h3")),
        liveUrl: live ? live.href : null,
        githubUrl: repo ? repo.href : null,
        techStack: [...card.querySelectorAll(".project-icons img")].map((img) =>
          img.alt.replace(/\s+icon$/i, "")
        ),
        screenshot: card.querySelector("a.image img")?.src ?? null,
      };
    });
  }

  function getResumeUrl() {
    return document.querySelector("a.resume")?.href ?? null;
  }

  const tools = [
    {
      name: "get_profile",
      title: "Get profile",
      description:
        "Get Alex Curtis-Slep's profile: name, role, summary, highlighted skills, contact email, social profile URLs and résumé URL.",
      annotations: { readOnlyHint: true },
      execute() {
        const intro = document.querySelector("#top p");
        return {
          name: text(document.querySelector("#top h1 strong")),
          role: "Software Engineer",
          summary: text(intro),
          skills: [...(intro?.querySelectorAll("strong") ?? [])]
            .map(text)
            .filter((s) => s.toLowerCase() !== "software engineer"),
          email: getEmail(),
          socialLinks: getSocialLinks(),
          resumeUrl: getResumeUrl(),
        };
      },
    },
    {
      name: "list_projects",
      title: "List projects",
      description:
        "List portfolio projects with name, live URL, GitHub URL and tech stack. Optionally filter by a technology (case-insensitive, e.g. 'React').",
      inputSchema: {
        type: "object",
        properties: {
          tech: { type: "string", description: "Only return projects using this technology." },
        },
      },
      annotations: { readOnlyHint: true },
      execute({ tech } = {}) {
        let projects = getProjects();
        if (typeof tech === "string" && tech.trim()) {
          const needle = tech.trim().toLowerCase();
          projects = projects.filter((p) =>
            p.techStack.some((t) => t.toLowerCase().includes(needle))
          );
        }
        return { projects };
      },
    },
    {
      name: "get_project",
      title: "Get project details",
      description: "Get one project's details by name (case-insensitive, partial match allowed).",
      inputSchema: {
        type: "object",
        properties: { name: { type: "string", description: "Project name, e.g. 'NBA Draft Hub'." } },
        required: ["name"],
      },
      annotations: { readOnlyHint: true },
      execute({ name } = {}) {
        if (typeof name !== "string" || !name.trim()) throw new TypeError("name is required");
        const needle = name.trim().toLowerCase();
        const project = getProjects().find((p) => p.name.toLowerCase().includes(needle));
        if (!project) throw new Error(`No project matching "${name}"`);
        return project;
      },
    },
    {
      name: "get_contact",
      title: "Get contact details",
      description: "Get the contact email address, social profile URLs and résumé URL.",
      annotations: { readOnlyHint: true },
      execute() {
        return { email: getEmail(), socialLinks: getSocialLinks(), resumeUrl: getResumeUrl() };
      },
    },
    {
      name: "copy_email",
      title: "Copy email",
      description:
        "Try to copy the contact email to the user's clipboard (same as clicking the envelope icon). Browsers often block clipboard writes that don't come from a real click; if copied is false, give the user the returned email address directly.",
      async execute() {
        if (typeof window.copyEmail !== "function") throw new Error("copyEmail is unavailable");
        const email = getEmail();
        const copied = await window.copyEmail();
        if (!copied) {
          return {
            copied: false,
            email,
            reason: "The browser blocked the clipboard write (it usually requires a click on the page).",
          };
        }
        return { copied: true, email, confirmation: text(document.getElementById("success-msg")) };
      },
    },
    {
      name: "go_to_section",
      title: "Go to section",
      description: "Scroll the page to a section: 'about' or 'projects'.",
      inputSchema: {
        type: "object",
        properties: { section: { type: "string", enum: ["about", "projects"] } },
        required: ["section"],
      },
      execute({ section } = {}) {
        if (section !== "about" && section !== "projects") {
          throw new TypeError("section must be 'about' or 'projects'");
        }
        const id = section === "about" ? "top" : "projects";
        const navHeight = document.getElementById("nav")?.offsetHeight ?? 0;
        const top = document.getElementById(id).getBoundingClientRect().top + window.scrollY - navHeight;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
        return { section };
      },
    },
  ];

  // Register each tool on its own, so one failure (sync throw or rejection)
  // doesn't stop the rest from registering.
  for (const tool of tools) {
    const warn = (err) => console.warn(`WebMCP: could not register ${tool.name}`, err);
    try {
      Promise.resolve(context.registerTool(tool)).catch(warn);
    } catch (err) {
      warn(err);
    }
  }
}
