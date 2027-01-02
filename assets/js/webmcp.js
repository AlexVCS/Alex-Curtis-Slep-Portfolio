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

  function getEmail() {
    return typeof window.getContactEmail === "function" ? window.getContactEmail() : "";
  }

  function getSocialLinks() {
    return [...document.querySelectorAll(".social a")].map((link) => ({
      network: link.getAttribute("aria-label"),
      url: link.href,
    }));
  }

  function getProjects() {
    return [...document.querySelectorAll("#projects article")].map((card) => {
      const links = [...card.querySelectorAll(".project-links a")];
      const live = links.find((a) => text(a).toLowerCase() === "live");
      const repo = links.find((a) => text(a).toLowerCase() === "github");
      return {
        name: text(card.querySelector("h3")),
        liveUrl: live ? live.href : null,
        githubUrl: repo ? repo.href : null,
        techStack: [...card.querySelectorAll(".project-icons img")].map((img) =>
          img.alt.replace(/\s+icon$/i, "")
        ),
        screenshot: card.querySelector(".preview img")?.src ?? null,
      };
    });
  }

  function getResumeUrl() {
    return document.querySelector("a.resume")?.href ?? null;
  }

  // A thrown message never reaches the agent, so tools return { error } instead.
  const errorSchema = {
    type: "object",
    properties: { error: { type: "string" } },
    required: ["error"],
  };
  const projectSchema = {
    type: "object",
    properties: {
      name: { type: "string" },
      liveUrl: { type: ["string", "null"] },
      githubUrl: { type: ["string", "null"] },
      techStack: { type: "array", items: { type: "string" } },
      screenshot: { type: ["string", "null"] },
    },
    required: ["name", "liveUrl", "githubUrl", "techStack", "screenshot"],
  };

  const contactProperties = {
    email: { type: "string" },
    socialLinks: {
      type: "array",
      items: {
        type: "object",
        properties: { network: { type: "string" }, url: { type: "string" } },
        required: ["network", "url"],
      },
    },
    resumeUrl: { type: ["string", "null"] },
  };

  const tools = [
    {
      name: "get_profile",
      title: "Get profile",
      description:
        "Get Alex Curtis-Slep's profile. Use to learn who Alex is, what they work with and how to reach them.",
      outputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          summary: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          ...contactProperties,
        },
        required: ["name", "role", "summary", "skills", "email", "socialLinks", "resumeUrl"],
      },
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
        "List Alex's portfolio projects. Use to see what Alex has built, or built with a given technology.",
      inputSchema: {
        type: "object",
        properties: {
          tech: {
            type: "string",
            description: "Only return projects using this technology, e.g. 'React'. Case-insensitive.",
          },
        },
      },
      outputSchema: {
        anyOf: [
          {
            type: "object",
            properties: { projects: { type: "array", items: projectSchema } },
            required: ["projects"],
          },
          errorSchema,
        ],
      },
      annotations: { readOnlyHint: true },
      execute({ tech } = {}) {
        if (tech !== undefined && typeof tech !== "string") return { error: "tech must be a string" };
        let projects = getProjects();
        if (tech?.trim()) {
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
      description: "Get the details of one portfolio project.",
      inputSchema: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Full or partial project name, e.g. 'NBA Draft Hub'. Case-insensitive.",
          },
        },
        required: ["name"],
      },
      outputSchema: { anyOf: [projectSchema, errorSchema] },
      annotations: { readOnlyHint: true },
      execute({ name } = {}) {
        if (typeof name !== "string" || !name.trim()) return { error: "name is required" };
        const needle = name.trim().toLowerCase();
        const projects = getProjects();
        return (
          projects.find((p) => p.name.toLowerCase().includes(needle)) ?? {
            error: `No project matching "${name}". Available: ${projects.map((p) => p.name).join(", ")}.`,
          }
        );
      },
    },
    {
      name: "get_contact",
      title: "Get contact details",
      description: "Get the ways to contact Alex. Use when the user wants to reach out or see their résumé.",
      outputSchema: {
        type: "object",
        properties: contactProperties,
        required: ["email", "socialLinks", "resumeUrl"],
      },
      annotations: { readOnlyHint: true },
      execute() {
        return { email: getEmail(), socialLinks: getSocialLinks(), resumeUrl: getResumeUrl() };
      },
    },
    {
      name: "copy_email",
      title: "Copy email",
      description:
        "Try to copy the contact email to the user's clipboard (same as clicking the envelope icon). Browsers often block clipboard writes that don't come from a real click; if it fails, give the user the email address directly.",
      async execute() {
        if (typeof window.copyEmail !== "function") return { error: "Copying is unavailable on this page." };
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
      description: "Scroll the page to one of its sections.",
      inputSchema: {
        type: "object",
        properties: {
          section: { type: "string", enum: ["about", "projects"], description: "Section to show." },
        },
        required: ["section"],
      },
      execute({ section } = {}) {
        if (section !== "about" && section !== "projects") {
          return { error: "section must be 'about' or 'projects'" };
        }
        const id = section === "about" ? "top" : "projects";
        document.getElementById(id).scrollIntoView();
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
