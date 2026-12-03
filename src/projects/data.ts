import { projects } from '../../assets/data/projects.js';
export const PROJECTS = projects;
export type ProjectItem = (typeof projects)[number];
export type ProjectCategory = string;
