import { createClient } from "@/prismicio";
import { localizedUrl } from "@/lib/seo";
import { redirectedBlogUids } from "@/data/blogRedirects.mjs";

// /llms.txt: guia do site para as IAs. Os artigos entram sozinhos quando são publicados no portal da Arpux
// (a publicação chama /api/revalidate, que renova a tag "prismic"), como no sitemap.
export const dynamic = "force-static";

const BASE = `# Dr. Thomas Benson: Cirurgião Plástico em São Paulo

> Dr. Thomas Benson, PhD, é cirurgião plástico em São Paulo (Vila Nova Conceição, ao lado do Parque Ibirapuera), especialista em cirurgia facial e Deep Plane Facelift. Título de especialista pelo European Board of Plastic Surgery. CRM-SP 119.278, RQE 29279.

## Cirurgias faciais
- [Cirurgia plástica facial em São Paulo](https://www.thomasbenson.com.br/pt/cirurgia-plastica-facial): visão geral de todas as cirurgias do rosto e do pescoço
- [Lifting facial](https://www.thomasbenson.com.br/pt/cirurgias/lifting-facial): técnicas de lifting, do mini lifting ao Deep Plane
- [Deep Neck Lift](https://www.thomasbenson.com.br/pt/cirurgias/deep-neck-lift): lifting profundo do pescoço
- [Deep Plane Facelift](https://www.thomasbenson.com.br/pt/cirurgias/deep-plane-facelift): lifting facial profundo, resultado natural e duradouro
- [Blefaroplastia](https://www.thomasbenson.com.br/pt/cirurgias/blefaroplastia): cirurgia das pálpebras
- [Rinoplastia](https://www.thomasbenson.com.br/pt/cirurgias/rinoplastia): cirurgia do nariz
- [Lifting frontal](https://www.thomasbenson.com.br/pt/cirurgias/lifting-frontal): elevação das sobrancelhas e testa (endoscópico)
- [Lifting labial](https://www.thomasbenson.com.br/pt/cirurgias/lifting-labial): lip lift
- [Lipoenxertia facial](https://www.thomasbenson.com.br/pt/cirurgias/lipoenxertia-facial)
- [Otoplastia](https://www.thomasbenson.com.br/pt/cirurgias/otoplastia)

## Sobre
- [Dr. Thomas Benson](https://www.thomasbenson.com.br/pt/dr-thomas): formação, títulos e trajetória
- [Antes e depois](https://www.thomasbenson.com.br/pt/antes-e-depois)
- [Imprensa](https://www.thomasbenson.com.br/pt/imprensa)
- [Pacientes no exterior](https://www.thomasbenson.com.br/en/pacientes-no-exterior)

## Conteúdo
- [Blog](https://www.thomasbenson.com.br/pt/blog): artigos sobre cirurgia plástica facial, recuperação e preços
- [Sitemap](https://www.thomasbenson.com.br/sitemap.xml)

## Artigos do blog
{{ARTIGOS}}

## Contato
- Endereço: Av. Antônio Joaquim de Moura Andrade, 315, Vila Nova Conceição, São Paulo, SP
- Telefones: +55 (11) 97241-5960 · +55 (11) 4305-6070
`;

const limpo = (v) => (Array.isArray(v) ? v.map((b) => b.text).join(" ") : String(v || "")).replace(/\s+/g, " ").trim();

export async function GET() {
  const posts = await createClient().getAllByType("blog_post", {
    fetch: ["blog_post.title", "blog_post.description", "blog_post.date"],
  });
  const artigos = posts
    .filter((p) => !redirectedBlogUids.has(p.uid))
    .map((p) => {
      const resumo = limpo(p.data.description);
      return `- [${limpo(p.data.title)}](${localizedUrl("pt", `/blog/${p.uid}`)})${resumo ? `: ${resumo}` : ""}`;
    })
    .join("\n");
  return new Response(BASE.replace("{{ARTIGOS}}", () => artigos), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
