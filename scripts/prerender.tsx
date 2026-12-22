import { renderToString } from 'react-dom/server'
import { Landing } from '../src/App.tsx'
import Directory from '../src/components/Directory.tsx'
import ProjectPage from '../src/components/ProjectPage.tsx'
import { BlogIndex } from '../src/components/blog/BlogIndex.tsx'
import { BlogArticle } from '../src/components/blog/BlogPostView.tsx'
import { servicePages } from '../src/data/servicePages.ts'
import { projects } from '../src/data/projects.ts'
import { getBlogPosts } from '../src/lib/blog.ts'
import { SITE_META } from '../src/lib/siteMeta.ts'

export function pages() {
  const blog = getBlogPosts()
  return [
    {path:'', title:SITE_META.title, description:SITE_META.description, body:renderToString(<Landing section="" />)},
    {path:'blog', title:'Blog — FilipeStudio | Corrida, rotina e vida de dev',
      description:'Histórias sobre atletismo, constância, rotina e os bastidores do FilipeStudio — sem papo furado.',
      body:renderToString(<main><BlogIndex /></main>)},
    ...blog.map(post => ({
      path:'blog/'+post.slug, title:post.title+' — FilipeStudio', description:post.excerpt || post.title,
      body:renderToString(<main><BlogArticle slug={post.slug} /></main>), image:post.cover,
      schema:{'@type':'BlogPosting', headline:post.title, datePublished:post.date,
        author:{'@type':'Person',name:post.author},articleSection:post.category},
    })),
    ...projects.map(project => ({
      path:'projetos/'+project.slug, title:project.title+' — Estudo de caso | Filipe Studio',
      description:project.description, image:project.gallery[0].file,
      body:renderToString(<ProjectPage slug={project.slug} />), schema:{'@type':'CreativeWork'},
    })),
    ...servicePages.map(service => ({
      path:'servicos/'+service.slug, title:service.title+' | Filipe Studio',description:service.intro,
      body:renderToString(<Directory path={'servicos/'+service.slug} />),
      schema:{'@type':'Service',serviceType:service.title,areaServed:['Belo Horizonte','Brasil'],
        provider:{'@type':'ProfessionalService',name:'Filipe Studio',url:SITE_META.url}},
    })),
    ...[
      ['servicos','Serviços de desenvolvimento web em BH','Compare sites institucionais, landing pages, portfólios, redesign, SEO técnico e manutenção.'],
      ['projetos','Projetos de desenvolvimento web','Conheça as decisões de design e desenvolvimento nos projetos Preço Absurdo e Filipe Studio.'],
      ['404','Página não encontrada','Volte à página inicial ou encontre os serviços e artigos do Filipe Studio.'],
    ].map(([path,title,description]) => ({
      path, title:title+' | Filipe Studio', description, body:renderToString(<Directory path={path} />),
    })),
  ]
}
