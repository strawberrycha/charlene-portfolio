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
  desktop?: SlideImage;
  mobile?: SlideImage;
};

// Add these optional fields to a project’s caseStudy. Give each slide a label and alt text
// for each image. Supply a portrait mobile image when available. For diagrams, put the
// project’s own colors in the image. Name, role, tech stack, and live URL can come from the project.
export type ProjectCaseStudy = {
  eyebrow?: string; // Type and year.
  frame?: "browser" | "terminal" | "phone";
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

export type ProjectItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  number: string;
  problemSolved: string;
  techStack: string[];
  role?: string;
  liveUrl?: string;
  supplementaryProject?: boolean;
  caseStudy?: ProjectCaseStudy;
  col1Image1: string;
  col1Image2?: string;
  col2Image?: string;
};

export const PROJECTS = projects as ProjectItem[];
export type ProjectCategory = string;
