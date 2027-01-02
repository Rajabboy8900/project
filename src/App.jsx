import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import About from './components/About';
import Blog from './components/Blog';
import Build from './components/Build';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Cursor from './components/Cursor';
import Journey from './components/Journey';
import Loader, { shouldGreet } from './components/Loader';
import Navigation from './components/Navigation';
import Skills from './components/Skills';
import Work from './components/Work';
import { defaultProjects, defaultSkills } from './data';
import { LangProvider } from './i18n';
import { api, track } from './lib/api';
import './styles/site.css';

const Admin = lazy(() => import('./components/Admin'));

/** Starts with the fallback and swaps in the API's list once it arrives with something in it. */
function useList(path, fallback) {
  const [list, setList] = useState(fallback);
  useEffect(() => {
    let current = true;
    api(path)
      .then((data) => current && Array.isArray(data) && data.length > 0 && setList(data))
      .catch((error) => console.warn(`Could not load ${path}: ${error.message}`));
    return () => { current = false; };
  }, [path]);
  return list;
}

const NO_POSTS = [];

function Site() {
  const skills = useList('/skills', defaultSkills);
  const projects = useList('/projects', defaultProjects);
  const blogs = useList('/blogs', NO_POSTS);

  const [greeting, setGreeting] = useState(shouldGreet);
  const greeted = useCallback(() => setGreeting(false), []);

  useEffect(() => track('view'), []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{greeting && <Loader key="loader" onDone={greeted} />}</AnimatePresence>
      <Cursor />
      <Navigation hasBlog={blogs.length > 0} />
      <main>
        <Hero ready={!greeting} />
        <About />
        <Build />
        <Skills skills={skills} />
        <Work projects={projects} skills={skills} />
        <Journey />
        {blogs.length > 0 && <Blog blogs={blogs} />}
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(window.location.hash === '#admin');

  useEffect(() => {
    const onHash = () => setIsAdmin(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (isAdmin) return <Suspense fallback={null}><Admin /></Suspense>;
  return <LangProvider><Site /></LangProvider>;
}
