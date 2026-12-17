import { DESCRIPTION, EMAIL, PRODUCTS, SITE_URL } from "@/lib/site";

export function GET() {
  const body = `# Trueread\n\n> ${DESCRIPTION}\n\n## Products\n\n${PRODUCTS.map((p) => `- [Trueread ${p.name}](${SITE_URL}${p.href}): ${p.line} ${p.status}.`).join("\n")}\n\n## Contact\n\n${EMAIL}\n`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
