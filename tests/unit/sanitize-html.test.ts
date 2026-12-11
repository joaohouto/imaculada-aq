import { describe, expect, it } from "vitest";
import { sanitizePostHtml } from "@/server/sanitization/sanitize-html";

describe("sanitizePostHtml (docs/05)", () => {
  it("remove <script>, on*=, javascript:, <iframe> e <style>", () => {
    const dirty = `
      <p onclick="alert(1)">Texto seguro</p>
      <script>alert('xss')</script>
      <style>body { display: none; }</style>
      <iframe src="https://evil.example"></iframe>
      <a href="javascript:alert(1)">Clique</a>
    `;

    const clean = sanitizePostHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("<style");
    expect(clean).not.toContain("<iframe");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Texto seguro</p>");
  });

  it("preserva formatação editorial, força rel seguro em links externos e restringe imagens ao Cloudinary", () => {
    const html = `
      <h2>Novena da Padroeira</h2>
      <p>Venha <strong>rezar</strong> conosco em <em>comunidade</em>.</p>
      <ul><li>Item 1</li></ul>
      <a href="https://diocese.example.org">Site da Diocese</a>
      <img src="https://res.cloudinary.com/demo/image/upload/v1/foto.jpg" alt="Fachada" />
      <img src="https://evil.example.com/tracker.png" alt="Bloqueada" />
    `;

    const clean = sanitizePostHtml(html);
    expect(clean).toContain("<h2>Novena da Padroeira</h2>");
    expect(clean).toContain("<strong>rezar</strong>");
    expect(clean).toContain("<ul><li>Item 1</li></ul>");
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain(
      "https://res.cloudinary.com/demo/image/upload/v1/foto.jpg",
    );
    expect(clean).not.toContain("evil.example.com");
  });
});
