import { getCollection } from 'astro:content';

export const contact = {
  cv: '/files/Yash-Vishwanath-CV.pdf',
  email: 'mailto:yashvishwanath@yahoo.com'
};

export const titles = {
  house: 'About me',
  arcade: 'Personal projects',
  studio: 'Professional projects',
  university: 'University projects',
  library: 'Blog posts',
  laboratory: 'Technical experiments'
};

export type Place = keyof typeof titles;

export async function portfolio() {
  const projects = (await getCollection('projects'))
    .sort((a,b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));
  const posts = (await getCollection('blog', ({data}) => !data.draft))
    .sort((a,b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

  return {
    projects, posts,
    arcade: projects.filter(p => p.data.category === 'personal'),
    studio: projects.filter(p => p.data.category === 'professional'),
    university: projects.filter(p => p.data.category === 'university'),
    laboratory: projects.filter(p => p.data.type === 'software'),
    library: posts,
    house: [
      {id:'about', data:{title:'About me'}},
      {id:'career', data:{title:'Career & skills'}},
      {id:'interests', data:{title:'Interests'}}
    ]
  };
}
