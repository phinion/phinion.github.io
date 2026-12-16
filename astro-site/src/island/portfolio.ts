import { getCollection } from 'astro:content';

export async function portfolio() {
  const projects = (await getCollection('projects'))
    .sort((a,b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0))
    .map(({ id, data }) => ({ ...data, href: '/projects/' + id + '/' }));
  const posts = (await getCollection('blog', ({data}) => !data.draft))
    .sort((a,b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
    .map(({ id, data }) => ({ ...data, href: '/blog/' + id + '/' }));

  return {
    house: { title: 'About me', items: [{
      title: "Hey, I’m Yash.",
      description: "I’m a game developer and software engineer who loves building interactive experiences, solving interesting problems and experimenting with creative ideas.",
      href: '/about/'
    }] },
    arcade: { title: 'Personal projects', items: projects.filter(p => p.category === 'personal') },
    studio: { title: 'Professional projects', items: projects.filter(p => p.category === 'professional') },
    library: { title: 'Blog posts', items: posts },
    laboratory: { title: 'Technical experiments', items: projects.filter(p => p.type === 'software') },
  };
}
