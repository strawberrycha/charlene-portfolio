import { projects } from '../../assets/data/projects.js';

type SlideImage = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  preview?: string;
  previewWidth?: number;
};

export type ProjectSlide = {
  label: string;
  type: "screenshot" | "diagram";
  desktop: SlideImage;
  mobile?: SlideImage;
};

// Add these optional fields to a project’s caseStudy. Give each slide a label and alt text
// for each image. Supply a portrait mobile image when available. For diagrams, put the
// project’s own colors in the image. Name, role, tech stack, and live URL can come from the project.
export type ProjectCaseStudy = {
  eyebrow?: string; // Type and year.
  title?: string;
  subtitle?: string;
  slides?: ProjectSlide[];
  challenge?: string;
  solution?: string;
  howItWorks?: string[];
  role?: string;
  context?: string;
  architecture?: string;
  techStack?: string[];
  liveUrl?: string;
};

export type ProjectItem = Omit<(typeof projects)[number], "caseStudy"> & {
  caseStudy?: ProjectCaseStudy;
  col1Image2?: string;
  col2Image?: string;
};

export const PROJECTS: ProjectItem[] = projects;
export type ProjectCategory = string;
