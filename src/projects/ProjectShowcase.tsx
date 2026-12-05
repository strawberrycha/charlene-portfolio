import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { observeScrollMotion } from 'portfolio:section-motion';
import type { ProjectItem } from './data';

function ProjectScreen({ name, screenshot }: { name: string; screenshot: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasScreenshot = screenshot && !/\/brand\/logo(?:[-.][^/]*)?$/i.test(screenshot);
  return (
    <div className="project-screen">
      {(!loaded || failed) && <span className="project-screen__placeholder">{name}</span>}
      {hasScreenshot && !failed && (
        <img
          src={screenshot}
          alt=""
          loading="lazy"
          decoding="async"
          className={loaded ? 'project-screen__image is-loaded' : 'project-screen__image'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function ShowcaseRow({ project, onSelectProject }: {
  project: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (row.current) return observeScrollMotion(row.current);
  }, []);
  const overview = project.caseStudy?.slides?.[0];
  const desktop = overview?.desktop;
  const mobile = overview?.mobile;
  const frame = project.caseStudy?.frame;

  return (
    <li className="project-showcase__entry" ref={row}>
      <article className="project-showcase__row" id={`project-${project.id}`}>
        <button
          type="button"
          className="project-showcase__open"
          aria-label={`Open details for ${project.name}`}
          onClick={event => {
            event.currentTarget.focus({ preventScroll: true });
            onSelectProject(project);
          }}
        />
        <div className="project-devices" data-frame={frame} data-project-frame={project.id} data-mobile-preview={mobile ? true : undefined} aria-hidden="true">
          {(!mobile || desktop) && (
            <div className="project-devices__laptop">
              <ProjectScreen name={project.name} screenshot={desktop?.preview ?? desktop?.src ?? project.col1Image1} />
            </div>
          )}
          {mobile && (
            <div className="project-devices__phone">
              <ProjectScreen name={project.name} screenshot={mobile.preview ?? mobile.src} />
            </div>
          )}
          {frame === "phone" && mobile && project.caseStudy?.slides?.[1]?.mobile && (
            <div className="project-devices__phone project-devices__phone--rear">
              <ProjectScreen name={project.name} screenshot={project.caseStudy.slides[1].mobile.preview ?? project.caseStudy.slides[1].mobile.src} />
            </div>
          )}
        </div>
        <div className="project-showcase__copy">
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          {project.techStack.length > 0 && (
            <ul className="project-showcase__tags" aria-label="Technologies">
              {project.techStack.map(technology => <li key={technology}>{technology}</li>)}
            </ul>
          )}
          {project.liveUrl && (
            <a
              className="project-showcase__link"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live site: ${project.name} (opens in a new tab)`}
              onClick={event => event.stopPropagation()}
            >
              Open live site <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export function ProjectShowcase({ projects, onSelectProject }: {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}) {
  const firstExercise = projects.find(project => project.supplementaryProject);
  return (
    <ul className="project-showcase" aria-label="Featured projects showcase">
      {projects.map(project => (
        <React.Fragment key={project.id}>
          {project === firstExercise && <li><h3 className="projects-supplementary-heading">More BSIT projects</h3></li>}
          <ShowcaseRow project={project} onSelectProject={onSelectProject} />
        </React.Fragment>
      ))}
    </ul>
  );
}
