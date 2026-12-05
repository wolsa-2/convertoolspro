import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,CalendarDays,Check,Clock3,Search,Share2} from 'lucide-react';
import {BLOG_POSTS} from '../blogData';
import {TOOLS} from '../constants';
import {TOOL_SEO_META} from '../toolContent';
import {createPageRegistry,findPageByRoute,slugifyArticleTitle} from '../seo/pageRegistry';
const categories=['All',...Array.from(new Set(BLOG_POSTS.map(p=>p.category)))];
const slugify=slugifyArticleTitle;
const BLOG_PAGE_REGISTRY=createPageRegistry({tools:TOOLS,toolSeoMeta:TOOL_SEO_META,blogPosts:BLOG_POSTS});
const fromPath=()=>{const s=location.pathname.replace(/^\/blog\/?/,'').replace(/\/$/,'');return s?BLOG_POSTS.find(p=>slugify(p.title)===s)??null:null};
const minutes=(html:string)=>Math.max(1,Math.ceil(html.replace(/<[^>]*>/g,' ').trim().split(/\s+/).filter(Boolean).length/200));
const headings=(html:string)=>[...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/gis)].map(m=>m[1].replace(/<[^>]*>/g,'').trim());
const imageDimensions=(src:string)=>src.endsWith('.svg')?{width:1200,height:675}:src.endsWith('/jpg-to-pdf.jpg')?{width:998,height:738}:{width:1321,height:738};
function meta(selector:string,key:string,value:string){let el=document.head.querySelector(selector) as HTMLMetaElement|null;if(!el){el=document.createElement('meta');const prop=selector.match(/\[(?:property|name)=["']([^"']+)/)?.[1];el.setAttribute(selector.includes('property=')?'property':'name',prop||'');document.head.appendChild(el)}el.setAttribute(key,value)}
export default function Blog(){
 const [post,setPost]=useState<(typeof BLOG_POSTS)[number]|null>(()=>fromPath());
 const [category,setCategory]=useState('All'),[query,setQuery]=useState(''),[copied,setCopied]=useState(false);
 useEffect(()=>{const sync=()=>{setPost(fromPath());scrollTo(0,0)};addEventListener('popstate',sync);return()=>removeEventListener('popstate',sync)},[]);
 useEffect(()=>{
  const route=post?'/blog/'+slugify(post.title):'/blog';
  const page=findPageByRoute(BLOG_PAGE_REGISTRY,route);
  const title=page?.title||(post?post.title+' | PhotoSize':'PhotoSize Journal: Image and PDF Guides | PhotoSize');
  const desc=page?.description||post?.metaDescription||'Practical guides for image resizing, photo formats, PDF workflows and photo requirements for online applications.';
  const url=page?.canonical||'https://photosize.vercel.app'+route;
  const image=page?.ogImage||'https://photosize.vercel.app/og/photosize-home.png';
  document.title=title;
  meta('meta[name="description"]','content',desc);
  meta('meta[property="og:title"]','content',title);
  meta('meta[property="og:description"]','content',desc);
  meta('meta[property="og:image"]','content',image);
  meta('meta[name="twitter:card"]','content','summary_large_image');
  meta('meta[name="twitter:title"]','content',title);
  meta('meta[name="twitter:description"]','content',desc);
  meta('meta[name="twitter:image"]','content',image);
  meta('meta[name="twitter:url"]','content',url);
  meta('meta[property="og:url"]','content',url);
  meta('meta[property="og:type"]','content',post?'article':'website');
  let c=document.querySelector('link[rel="canonical"]') as HTMLLinkElement|null;
  if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)}
  c.href=url;
  document.getElementById('photosize-static-schema')?.remove();
  const old=document.getElementById('photosize-blog-schema');
  old?.remove();
  const schema=document.createElement('script');
  schema.id='photosize-blog-schema';
  schema.type='application/ld+json';
  schema.text=JSON.stringify(post?{
   '@context':'https://schema.org',
   '@type':page?.schemaType||'Article',
   headline:post.title,
   description:desc,
   image,
   datePublished:new Date(post.date).toISOString(),
   dateModified:new Date(post.dateModified||post.date).toISOString(),
   author:{'@type':'Organization',name:post.author},
   publisher:{'@type':'Organization',name:'PhotoSize'},
   mainEntityOfPage:url
  }:{
   '@context':'https://schema.org',
   '@type':page?.schemaType||'Blog',
   name:'PhotoSize Journal',
   url,
   description:desc,
   blogPost:BLOG_POSTS.map(item=>({'@type':'BlogPosting',headline:item.title,url:'https://photosize.vercel.app/blog/'+slugify(item.title)}))
  });
  document.head.appendChild(schema);
  return()=>schema.remove();
 },[post]);
 const filtered=useMemo(()=>BLOG_POSTS.filter(p=>(category==='All'||p.category===category)&&(!query.trim()||[p.title,p.excerpt,p.category,...p.keywords].join(' ').toLowerCase().includes(query.trim().toLowerCase()))),[category,query]);
 const open=(p:(typeof BLOG_POSTS)[number])=>{history.pushState({},'','/blog/'+slugify(p.title));setPost(p);setCopied(false);scrollTo({top:0,behavior:'smooth'})};
 const back=()=>{history.pushState({},'','/blog');setPost(null);scrollTo({top:0,behavior:'smooth'})};
 const share=async()=>{try{if(navigator.share){await navigator.share({title:post?.title,url:location.href});return}await navigator.clipboard.writeText(location.href);setCopied(true)}catch{try{await navigator.clipboard.writeText(location.href);setCopied(true)}catch{}}};
 if(post){const heroImage=post.image==='/blog/strong-password-generator.jpg'?'/blog/strong-password-guide.svg':post.image;const toc=headings(post.content);const relatedIds:Record<number,number[]>={1:[3,5],3:[5,4],4:[3,5],5:[3,4]};const related=(relatedIds[post.id]||[]).flatMap(id=>{const match=BLOG_POSTS.find(item=>item.id===id);return match?[match]:[];});return <div className="ps-journal bg-[#F0F5FA] text-[#0F172A] mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><div className="mb-7 flex justify-between gap-3"><button onClick={back} className="inline-flex items-center gap-2 rounded-full border border-[#D7E3F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] hover:border-[#2563EB]"><ArrowLeft size={16}/> All articles</button><button onClick={share} className="inline-flex items-center gap-2 rounded-full border border-[#D7E3F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] hover:border-[#2563EB]">{copied?<Check size={16}/>:<Share2 size={16}/>} {copied?'Link copied':'Share article'}</button></div><article className="overflow-hidden rounded-[30px] border border-[#D7E3F0] bg-white shadow-sm">{post.image&&<img src={heroImage} alt={post.title} width={imageDimensions(post.image).width} height={imageDimensions(post.image).height} className="aspect-[16/7] max-h-[520px] w-full object-cover" loading="eager" fetchPriority="high" decoding="async"/>}<div className="mx-auto max-w-4xl px-5 py-8 sm:px-10 lg:px-14 lg:py-12"><div className="mb-6 flex flex-wrap gap-4 text-xs font-semibold text-[#475569]"><span className="rounded-full bg-[#EAF2FF] px-3 py-1.5 text-[#1D4ED8]">{post.category}</span><span className="inline-flex items-center gap-1"><CalendarDays size={14}/>{post.date}</span>{post.dateModified&&post.dateModified!==post.date&&<span className="inline-flex items-center gap-1"><CalendarDays size={14}/>Updated {post.dateModified}</span>}<span className="inline-flex items-center gap-1"><Clock3 size={14}/>{minutes(post.content)} min read</span></div><h1 className="text-3xl font-bold leading-tight tracking-[-.04em] text-[#0F172A] sm:text-5xl">{post.title}</h1><p className="mt-6 text-lg leading-8 text-[#475569]">{post.excerpt}</p><div className="my-7 border-y border-[#E2EAF3] py-4 text-sm text-[#475569]"><strong className="text-[#0F172A]">{post.author}</strong> · PhotoSize Journal</div>{toc.length>2&&<nav aria-label="Article contents" className="my-8 rounded-2xl border border-[#E2EAF3] bg-[#F0F5FA] p-5"><p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#475569]">In this guide</p><ol className="grid gap-2 sm:grid-cols-2">{toc.map((h,i)=><li key={h} className="text-sm text-[#334155]"><b className="mr-2 text-[#2563EB]">{String(i+1).padStart(2,'0')}</b>{h}</li>)}</ol></nav>}<div className="ps-blog-content" dangerouslySetInnerHTML={{__html:post.content}}/><div className="mt-10 border-t border-[#E2EAF3] pt-6 text-sm text-[#475569]">Filed under <strong className="text-[#0F172A]">{post.category}</strong></div></div></article>{related.length>0&&<section className="mt-12"><h2 className="mb-5 text-2xl font-bold text-[#0F172A]">Related guides</h2><div className="grid gap-4 sm:grid-cols-2">{related.map(p=><a key={p.id} href={`/blog/${slugify(p.title)}`} onClick={event=>{event.preventDefault();open(p)}} className="block rounded-2xl border border-[#D7E3F0] bg-white p-5 text-left no-underline hover:border-[#2563EB]"><b className="text-lg text-[#0F172A]">{p.title}</b><p className="mt-2 text-sm leading-6 text-[#475569]">{p.excerpt}</p></a>)}</div></section>}</div>}
 return <div className="ps-journal bg-[#F0F5FA] text-[#0F172A] mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
 <section className="relative isolate overflow-hidden rounded-[30px] border border-[#D7E3F0] bg-[#F0F5FA] px-6 py-10 sm:px-10 lg:px-14 lg:py-16"><div className="max-w-3xl"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D7E3F0] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#5B626B]"><BookOpen size={14} className="text-[#2563EB]"/> PhotoSize Journal</div><h1 className="text-4xl font-bold leading-[1.04] tracking-[-.05em] text-[#0F172A] sm:text-5xl lg:text-6xl">Make more of your<br/><span className="text-[#1D4ED8]">digital workflow.</span></h1><p className="mt-5 max-w-2xl text-base leading-7 text-[#475569] sm:text-lg">Straightforward guides for working with images, PDFs and everyday digital files. Learn the right format, improve quality and get more from simple tools.</p><div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold text-[#475569]"><span className="rounded-full bg-[#0F172A] px-3 py-1.5 text-white">{BLOG_POSTS.length} guides</span><span>Practical how-tos</span><span>Clear explanations</span></div></div></section>
 <section className="space-y-5"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-[#1D4ED8]">Browse the library</p><h2 className="mt-1 text-2xl font-bold text-[#0F172A] sm:text-3xl">Find your next useful read</h2></div><label className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-[#D7E3F0] bg-white px-4 focus-within:border-[#2563EB] md:max-w-sm"><Search size={18} className="text-[#64748B]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search guides and topics..." aria-label="Search articles" className="w-full bg-transparent text-sm text-[#0F172A] outline-none"/></label></div><div className="flex gap-2 overflow-x-auto pb-2" aria-label="Filter by category">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} aria-pressed={category===c} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold ${category===c?'bg-[#0F172A] text-white':'border border-[#D7E3F0] bg-white text-[#475569] hover:border-[#2563EB]'}`}>{c}</button>)}</div></section>
 {filtered.length? <><section className="grid overflow-hidden rounded-[28px] border border-[#D7E3F0] bg-white shadow-sm lg:grid-cols-2"><div className="relative aspect-[16/9] overflow-hidden bg-[#E2EAF3]">{filtered[0].image&&<img src={filtered[0].image} alt={filtered[0].title} width={imageDimensions(filtered[0].image).width} height={imageDimensions(filtered[0].image).height} className="absolute inset-0 h-full w-full object-cover" loading="eager" fetchPriority="high" decoding="async"/>}</div><div className="flex flex-col justify-center p-6 sm:p-10"><span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Featured guide · {filtered[0].category}</span><h2 className="mt-4 text-2xl font-bold leading-tight text-[#0F172A] sm:text-3xl">{filtered[0].title}</h2><p className="mt-4 text-sm leading-7 text-[#475569]">{filtered[0].excerpt}</p><a href={`/blog/${slugify(filtered[0].title)}`} onClick={event=>{event.preventDefault();open(filtered[0])}} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white no-underline hover:bg-[#1D4ED8]">Read featured guide <ArrowUpRight size={17}/></a></div></section><section><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-[#475569]">The library</p><h2 className="mt-1 text-2xl font-bold text-[#0F172A]">Explore all guides</h2></div><span className="text-sm text-[#475569]">{filtered.length} articles</span></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((p,i)=><article key={p.id} className="group flex flex-col overflow-hidden rounded-[24px] border border-[#D7E3F0] bg-white transition hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg"><a href={`/blog/${slugify(p.title)}`} onClick={event=>{event.preventDefault();open(p)}} className="relative block aspect-[16/9] overflow-hidden bg-[#E2EAF3] text-left" aria-label={'Read '+p.title}>{p.image&&<img src={p.image} alt={p.title} width={imageDimensions(p.image).width} height={imageDimensions(p.image).height} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"/>}</a><div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#475569]"><span className="rounded-full bg-[#EAF2FF] px-2.5 py-1.5 text-[#1D4ED8]">{p.category}</span><span className="inline-flex items-center gap-1"><Clock3 size={12}/>{minutes(p.content)} min</span></div><h3 className="mt-4 text-lg font-bold leading-snug text-[#0F172A]">{p.title}</h3><p className="mt-3 flex-1 text-sm leading-6 text-[#475569]">{p.excerpt}</p><a href={`/blog/${slugify(p.title)}`} onClick={event=>{event.preventDefault();open(p)}} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#1D4ED8] no-underline">Read guide <ArrowRight size={16}/></a></div></article>)}</div></section></>:<div className="rounded-3xl border border-dashed border-[#D9D3CB] bg-white px-6 py-14 text-center"><h3 className="text-lg font-bold text-[#0F172A]">No guides found</h3><p className="mt-2 text-sm text-[#475569]">Try another search or category.</p><button onClick={()=>{setQuery('');setCategory('All')}} className="mt-5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white">Clear filters</button></div>}
 <section className="rounded-[24px] bg-[#0F172A] px-6 py-8 text-white sm:px-9"><p className="text-xs font-bold uppercase tracking-widest text-[#67E8F9]">Explore PhotoSize</p><div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-xl font-bold sm:text-2xl">Put the guides into practice.</h2><p className="mt-2 text-sm text-white/65">Open the free tools and work with your images and files in one place.</p></div><a href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white">Explore tools <ArrowRight size={16}/></a></div></section>
 </div>
}